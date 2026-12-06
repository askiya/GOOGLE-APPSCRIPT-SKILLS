param(
  [string]$Skill,
  [string]$Bundle,
  [switch]$ListBundles,
  [string]$Destination = (Join-Path $HOME '.agents\skills'),
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$skillsRoot = Join-Path $repoRoot 'skills'
$indexFile = Join-Path $repoRoot 'index.json'

if (-not (Test-Path -LiteralPath $skillsRoot -PathType Container)) {
  throw "Skills directory not found: $skillsRoot"
}

function Load-Bundles {
  if (-not (Test-Path -LiteralPath $indexFile -PathType Leaf)) {
    throw "Bundle catalog index.json not found: $indexFile"
  }
  $idx = Get-Content -LiteralPath $indexFile -Raw -Encoding UTF8 | ConvertFrom-Json
  return $idx.bundles
}

if ($ListBundles) {
  $bundles = Load-Bundles
  Write-Output "Available bundles:"
  foreach ($prop in $bundles.PSObject.Properties) {
    $b = $prop.Value
    Write-Output ("  - {0} ({1} skills): {2}" -f $prop.Name, $b.skills.Count, $b.description)
  }
  exit 0
}

if ($Skill -and $Bundle) {
  throw "Specify either -Skill or -Bundle, not both."
}

$sourceDirs = if ($Skill) {
  $candidate = Join-Path $skillsRoot $Skill
  if (-not (Test-Path -LiteralPath $candidate -PathType Container)) {
    $available = (Get-ChildItem -LiteralPath $skillsRoot -Directory).Name -join ', '
    throw "Unknown skill '$Skill'. Available: $available"
  }
  @(Get-Item -LiteralPath $candidate)
} elseif ($Bundle) {
  $bundles = Load-Bundles
  $entry = $bundles.PSObject.Properties[$Bundle]
  if (-not $entry) {
    $available = ($bundles.PSObject.Properties.Name) -join ', '
    throw "Unknown bundle '$Bundle'. Available: $available"
  }
  $items = @()
  foreach ($sid in $entry.Value.skills) {
    $candidate = Join-Path $skillsRoot $sid
    if (-not (Test-Path -LiteralPath $candidate -PathType Container)) {
      throw "Bundle '$Bundle' references missing skill '$sid'."
    }
    $items += Get-Item -LiteralPath $candidate
  }
  $items
} else {
  @(Get-ChildItem -LiteralPath $skillsRoot -Directory)
}

New-Item -ItemType Directory -Path $Destination -Force | Out-Null
$installed = @()

foreach ($source in $sourceDirs) {
  $target = Join-Path $Destination $source.Name
  if (Test-Path -LiteralPath $target) {
    if (-not $Force) {
      throw "Target already exists: $target. Re-run with -Force to replace it."
    }
    $resolvedDestination = (Resolve-Path -LiteralPath $Destination).Path
    $resolvedTarget = (Resolve-Path -LiteralPath $target).Path
    if (-not $resolvedTarget.StartsWith($resolvedDestination, [System.StringComparison]::OrdinalIgnoreCase)) {
      throw "Refusing to remove a target outside the destination: $resolvedTarget"
    }
    Remove-Item -LiteralPath $resolvedTarget -Recurse -Force
  }
  Copy-Item -LiteralPath $source.FullName -Destination $target -Recurse
  $installed += $source.Name
}

Write-Output ("Installed {0} skill(s) to {1}: {2}" -f $installed.Count, $Destination, ($installed -join ', '))
Write-Output 'Restart your AI agent if the skills do not appear automatically.'
