param(
  [string]$Voice = "en-GB-SoniaNeural",
  [string]$Rate = "+0%",
  [string]$Pitch = "+4Hz"
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$VideoRoot = Join-Path $ProjectRoot "release-artifacts/video"
$SrtPath = Join-Path $VideoRoot "popp1ns-build-week-editorial.srt"
$SourceVideo = Join-Path $VideoRoot "popp1ns-build-week-editorial-captioned.mp4"
$WorkRoot = Join-Path $VideoRoot "poppins-inspired-voice-v2"
$VoiceTrack = Join-Path $WorkRoot "popp1ns-poppins-inspired-voice.wav"
$OutputVideo = Join-Path $VideoRoot "popp1ns-build-week-poppins-inspired-captioned.mp4"

New-Item -ItemType Directory -Force -Path $WorkRoot | Out-Null

function Convert-SrtTimeToSeconds {
  param([string]$Value)
  if ($Value -notmatch '^(\d{2}):(\d{2}):(\d{2}),(\d{3})$') {
    throw "Invalid SRT time: $Value"
  }
  return ([int]$Matches[1] * 3600) + ([int]$Matches[2] * 60) + [int]$Matches[3] + ([int]$Matches[4] / 1000)
}

$RawSrt = Get-Content -Raw -LiteralPath $SrtPath
$Blocks = [regex]::Split($RawSrt.Trim(), "\r?\n\r?\n")
$Cues = @()

foreach ($Block in $Blocks) {
  $Lines = $Block -split "\r?\n"
  if ($Lines.Count -lt 3) { continue }
  if ($Lines[1] -notmatch '^(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})$') {
    throw "Invalid SRT cue timing: $($Lines[1])"
  }

  $Start = Convert-SrtTimeToSeconds $Matches[1]
  $End = Convert-SrtTimeToSeconds $Matches[2]
  $CaptionText = ($Lines[2..($Lines.Count - 1)] -join ' ').Trim()

  # POPP1NS is the written brand. The spoken brand is deliberately "Poppins".
  $SpokenText = $CaptionText -replace 'POPP1NS', 'Poppins'
  $SpokenText = $SpokenText -replace '\bGPT\b', 'G P T'

  $Cues += [pscustomobject]@{
    Index = [int]$Lines[0]
    Start = $Start
    End = $End
    CaptionText = $CaptionText
    SpokenText = $SpokenText
  }
}

if ($Cues.Count -eq 0) { throw "No narration cues were parsed." }

$Inputs = @()
$Labels = @()
$CueReceipt = @()

foreach ($Cue in $Cues) {
  $SegmentName = "segment-{0:D2}.mp3" -f $Cue.Index
  $SegmentPath = Join-Path $WorkRoot $SegmentName

  if (-not (Test-Path -LiteralPath $SegmentPath)) {
    $EdgeArgs = @(
      '-m', 'edge_tts',
      '--voice', $Voice,
      "--rate=$Rate",
      "--pitch=$Pitch",
      '--text', $Cue.SpokenText,
      '--write-media', $SegmentPath
    )
    & python @EdgeArgs
    if ($LASTEXITCODE -ne 0) { throw "edge-tts failed for cue $($Cue.Index)." }
  }

  $DurationText = & ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $SegmentPath
  if ($LASTEXITCODE -ne 0) { throw "ffprobe failed for cue $($Cue.Index)." }
  $Duration = [double]::Parse($DurationText.Trim(), [Globalization.CultureInfo]::InvariantCulture)
  $CueDuration = $Cue.End - $Cue.Start
  $Window = [Math]::Max(0.25, $CueDuration - 0.08)
  $Tempo = if ($Duration -gt $Window) { $Duration / $Window } else { 1.0 }
  if ($Tempo -gt 2.0) { throw "Cue $($Cue.Index) requires unsupported tempo $Tempo." }

  $InputIndex = $Labels.Count
  $TempoText = $Tempo.ToString('0.000000', [Globalization.CultureInfo]::InvariantCulture)
  $CueDurationText = $CueDuration.ToString('0.000000', [Globalization.CultureInfo]::InvariantCulture)
  $TimedSegmentPath = Join-Path $WorkRoot ("segment-{0:D2}-timed.wav" -f $Cue.Index)
  $TimedFilter = "aresample=48000,atempo=$TempoText,apad=whole_dur=$CueDurationText,atrim=duration=$CueDurationText,pan=stereo|c0=c0|c1=c0"
  & ffmpeg -y -loglevel error -i $SegmentPath -af $TimedFilter -c:a pcm_s24le $TimedSegmentPath
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed to time cue $($Cue.Index)." }

  $Inputs += @('-i', $TimedSegmentPath)
  $Labels += "[$InputIndex`:a]"

  $CueReceipt += [pscustomobject]@{
    cue = $Cue.Index
    startSeconds = $Cue.Start
    endSeconds = $Cue.End
    sourceDurationSeconds = [Math]::Round($Duration, 3)
    tempo = [Math]::Round($Tempo, 6)
    caption = $Cue.CaptionText
    spoken = $Cue.SpokenText
  }
}

$FilterGraph = (($Labels -join '') + "concat=n=$($Labels.Count):v=0:a=1,apad=whole_dur=91,atrim=duration=91,volume=2dB,alimiter=limit=0.95[voice]")
$MixArgs = @('-y') + $Inputs + @(
  '-filter_complex', $FilterGraph,
  '-map', '[voice]',
  '-t', '91',
  '-ar', '48000',
  '-ac', '2',
  '-c:a', 'pcm_s24le',
  $VoiceTrack
)

& ffmpeg @MixArgs
if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed to assemble the narration track." }

$MuxArgs = @(
  '-y',
  '-i', $SourceVideo,
  '-i', $VoiceTrack,
  '-map', '0:v:0',
  '-map', '1:a:0',
  '-c:v', 'copy',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-t', '91',
  '-movflags', '+faststart',
  $OutputVideo
)
& ffmpeg @MuxArgs
if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed to mux the revised contest master." }

$VideoHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $OutputVideo).Hash.ToLowerInvariant()
$AudioHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $VoiceTrack).Hash.ToLowerInvariant()
$Manifest = [ordered]@{
  schemaVersion = "popp1ns.media.voice.v2"
  generatedAt = (Get-Date).ToUniversalTime().ToString('o')
  sourceVideo = (Split-Path -Leaf $SourceVideo)
  sourceCaptions = (Split-Path -Leaf $SrtPath)
  voice = $Voice
  direction = "Original polished British magical-archive guide; brisk, warm, precise, and non-imitative."
  pronunciation = [ordered]@{
    written = "POPP1NS"
    spoken = "Poppins"
  }
  outputVideo = (Split-Path -Leaf $OutputVideo)
  outputVideoSha256 = $VideoHash
  voiceTrack = (Split-Path -Leaf $VoiceTrack)
  voiceTrackSha256 = $AudioHash
  cues = $CueReceipt
}
$Manifest | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 -LiteralPath (Join-Path $WorkRoot 'voice-render-manifest.json')

Write-Output ([pscustomobject]@{
  OutputVideo = $OutputVideo
  VideoSha256 = $VideoHash
  VoiceTrack = $VoiceTrack
  VoiceSha256 = $AudioHash
  CueCount = $Cues.Count
})
