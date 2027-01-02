# Update semua dashboard MMJ lalu upload ke GitHub Pages
# Repo  : HE-MMJ/he-mmj.github.io  (folder dashboard-mmj/ + index.html root; file HE collaborator tidak disentuh)
# Online: https://he-mmj.github.io/ (halaman utama, dibangun build_gabungan_he.py) & /dashboard-mmj/
param([switch]$TanpaGenerate)

$ErrorActionPreference = 'Stop'
$env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")

$R    = 'D:\01. ENGINEERING MMJ\9. MMJ 2026\02. MMJ Report\01. Daily Report'
$GAB  = "$R\01. Dashboard\00. Dashboard HTML Gabungan"
$CH   = "$R\01. Dashboard\00. Dashboard Coal Hauling"
$BS   = "$R\06. Rock\01. Input Daily"
$LT   = "$R\03. Rainfall"
$REPO = "$GAB\GitHub\he-mmj.github.io"
$D    = "$REPO\dashboard-mmj"

# ---------- Tahun data (user 2027-01-02: satu link, pilihan tahun 2026 & 2027) ----------
# $TH = tahun utama (tahun kemarin / H-1), terbuka pertama. $TH_LAIN = tahun yang tetap bisa dipilih di halaman.
# 2026 tetap dibuat ulang tiap hari supaya revisi data 2026 (mis. BSL, BA) ikut online.
$TH      = (Get-Date).AddDays(-1).Year
$TH_LAIN = @(2026..$TH | Where-Object { $_ -ne $TH -and $_ -ge ($TH - 1) })

function Langkah($t) { Write-Host ""; Write-Host ">> $t" -ForegroundColor Cyan }
function Gagal($t)   { Write-Host ""; Write-Host "GAGAL: $t" -ForegroundColor Red; exit 1 }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Gagal "Git belum terpasang." }

# ---------- 1. Generate ulang dashboard dari Excel terbaru ----------
if (-not $TanpaGenerate) {
  foreach ($y in @($TH_LAIN) + $TH) {
    $env:MMJ_TAHUN = "$y"
    $gen = @(
        @{ n = "Coal Hauling"; dir = $CH;  py = "Dashboard Tools\update_dashboard_hauling.py" },
        @{ n = "Batu Split";   dir = $BS;  py = "Dashboard Tools\update_dashboard.py" },
        @{ n = "Loss Time";    dir = $LT;  py = "Dashboard Tools\update_dashboard_losstime.py" },
        @{ n = "Gabungan";     dir = $GAB; py = "Tools\build_gabungan.py" }
    )
    foreach ($g in $gen) {
        Langkah "Update dashboard $($g.n) $y..."
        Push-Location $g.dir
        try {
            & python $g.py
            if ($LASTEXITCODE -ne 0) { Gagal "generator $($g.n) $y error (lihat pesan di atas). Upload dibatalkan." }
        } finally { Pop-Location }
    }
  }
  Remove-Item Env:MMJ_TAHUN -ErrorAction SilentlyContinue
}

# ---------- 1b. Upload DITAHAN (user 2026-11-28: review dulu sebelum push) ----------
# Selama file Tools\TAHAN_UPLOAD.txt ada, dashboard lokal tetap dibuat ulang tetapi TIDAK di-push ke GitHub.
# Hapus file itu (atau minta Claude) setelah review selesai.
$TAHAN = "$GAB\Tools\TAHAN_UPLOAD.txt"
if (Test-Path $TAHAN) {
    Write-Host ""
    Write-Host "DITAHAN: upload GitHub dilewati karena ada Tools\TAHAN_UPLOAD.txt" -ForegroundColor Yellow
    Get-Content $TAHAN | ForEach-Object { Write-Host "  $_" }
    exit 0
}

# ---------- 2. Siapkan salinan repo ----------
Langkah "Mengambil versi terbaru repo dari GitHub..."
if (-not (Test-Path "$REPO\.git")) {
    New-Item -ItemType Directory -Force "$GAB\GitHub" | Out-Null
    git clone https://github.com/HE-MMJ/he-mmj.github.io.git "$REPO"
    if ($LASTEXITCODE -ne 0) { Gagal "clone repo." }
}
Set-Location $REPO
git checkout -q -- .                       # buang sisa upload yang batal (salinan repo ini hanya cermin)
git pull --rebase --autostash -q origin main
if ($LASTEXITCODE -ne 0) { Gagal "git pull. Cek koneksi internet / login GitHub (gh auth login)." }

# ---------- 3. Salin file ----------
Langkah "Menyalin file dashboard..."
foreach ($x in "$D","$D\tools\gabungan","$D\tools\coal-hauling\logos","$D\tools\batu-split","$D\tools\loss-time") {
    New-Item -ItemType Directory -Force $x | Out-Null
}
Copy-Item "$GAB\Dashboard MMJ $TH.html"                    "$D\index.html"        -Force
Copy-Item "$CH\Dashboard Coal Hauling $TH.html"            "$D\coal-hauling.html" -Force
Copy-Item "$BS\Dashboard Angkutan Batu Split $TH.html"     "$D\batu-split.html"   -Force
Copy-Item "$LT\Dashboard Loss Time & Curah Hujan $TH.html" "$D\loss-time.html"    -Force

# build_gabungan.py versi repo sudah diubah collaborator (menu Heavy Equipment) -> jangan ditimpa
Copy-Item "$GAB\Update Dashboard Gabungan.bat", "$GAB\Upload Dashboard ke GitHub.bat", "$GAB\Tools\exec_template.html", "$GAB\Tools\shell_template.html", "$GAB\Tools\upload_github.ps1" "$D\tools\gabungan" -Force
Copy-Item "$CH\Update Dashboard Coal Hauling.bat", "$CH\Dashboard Tools\update_dashboard_hauling.py", "$CH\Dashboard Tools\hauling_template.html", "$CH\Dashboard Tools\target_rkap.json", "$CH\Dashboard Tools\target_rkap_2027.json", "$CH\Dashboard Tools\logo_mmj.png" "$D\tools\coal-hauling" -Force
Copy-Item "$CH\Dashboard Tools\logos\*.png" "$D\tools\coal-hauling\logos" -Force
Copy-Item "$BS\Update Dashboard.bat", "$BS\Dashboard Tools\update_dashboard.py", "$BS\Dashboard Tools\dashboard_template.html", "$BS\Dashboard Tools\logo_mmj.png" "$D\tools\batu-split" -Force
Copy-Item "$LT\Update Dashboard Loss Time.bat", "$LT\Dashboard Tools\update_dashboard_losstime.py", "$LT\Dashboard Tools\losstime_template.html", "$LT\Dashboard Tools\logo_mmj.png" "$D\tools\loss-time" -Force

# ---------- 3b. Selaraskan dengan editan collaborator (3-way merge, editan mereka tidak tertimpa) ----------
Langkah "Menyelaraskan dengan editan collaborator di repo..."
& python "$GAB\Tools\selaraskan_repo.py" "$REPO"
if ($LASTEXITCODE -eq 2) { Gagal "bentrok dengan editan collaborator (lihat daftar file di atas). Upload dibatalkan, repo tidak diubah." }
if ($LASTEXITCODE -ne 0) { Gagal "penyelarasan dengan repo. Upload dibatalkan." }

# ---------- 3c. Data tahun lain untuk pilihan tahun di halaman (js/data-tahun/<tahun>) ----------
foreach ($y in $TH_LAIN) {
    Langkah "Menyiapkan data $y untuk pilihan tahun..."
    & python "$D\tools\gabungan\siapkan_tahun.py" "$GAB\Tools\cache\$y" $y
    if ($LASTEXITCODE -ne 0) { Gagal "data tahun $y (siapkan_tahun.py). Upload dibatalkan." }
}

# ---------- 4. Bangun ulang halaman utama (index.html root: tab MMJ + Heavy Equipment) ----------
$HEB = Join-Path $D "tools\gabungan\build_gabungan_he.py"
if (Test-Path $HEB) {
    Langkah "Membangun ulang halaman utama (tab MMJ + Heavy Equipment)..."
    & python $HEB
    if ($LASTEXITCODE -ne 0) { Gagal "build halaman utama (build_gabungan_he.py). Upload dibatalkan." }
}

# ---------- 4b. Isi halaman Cost-Control/ (role ECC & Admin General) dengan Monitoring Cost Control (tanpa kata sandi data, cukup login) ----------
$MCC = 'D:\01. ENGINEERING MMJ\9. MMJ 2026\02. MMJ Report\03. Monthly Report\02. Cost Control\00. Monitoring Cost Control\Tools\publish_github_cc.py'
if ((Test-Path $MCC) -and (Test-Path "$REPO\Cost-Control\index.html")) {
    Langkah "Memasang Monitoring Cost Control ke halaman Cost-Control..."
    & python $MCC "$REPO"
    if ($LASTEXITCODE -ne 0) { Gagal "pasang Monitoring Cost Control (publish_github_cc.py). Upload dibatalkan." }
}

# ---------- 4c. Isi halaman CSR/ (role Admin General & Admin Eksternal) dengan Dashboard CSR ----------
$CSR = 'D:\01. ENGINEERING MMJ\9. MMJ 2026\02. MMJ Report\08. Support Divisi\01. External\Dashboard CSR\Tools\publish_github_csr.py'
if ((Test-Path $CSR) -and (Test-Path "$REPO\CSR\index.html")) {
    Langkah "Memasang Dashboard CSR ke halaman CSR..."
    & python $CSR "$REPO"
    if ($LASTEXITCODE -ne 0) { Gagal "pasang Dashboard CSR (publish_github_csr.py). Upload dibatalkan." }
}

# ---------- 5. Commit & push ----------
# semua hasil build (halaman utama, halaman per tab mis. Batu-Split/, assets/, login.html) - struktur bisa
# berubah sewaktu-waktu oleh collaborator; salinan repo ini hanya cermin & dibersihkan di awal, jadi aman ambil semua
$OUTS = @(".")
git add -A -- $OUTS
git diff --cached --quiet -- $OUTS
$adaBaru = ($LASTEXITCODE -ne 0)
# commit lokal yang belum terunggah (mis. sinkron data HE yang disetujui user) tetap di-push
$belumPush = [int](git rev-list --count origin/main..HEAD)
if (-not $adaBaru -and $belumPush -eq 0) {
    Write-Host ""
    Write-Host "Tidak ada perubahan - dashboard online sudah sama dengan versi terbaru." -ForegroundColor Yellow
    exit 0
}
Langkah "Upload ke GitHub..."
$tgl = Get-Date -Format "yyyy-MM-dd HH:mm"
if ($adaBaru) {
    git commit -q -m "Update Dashboard MMJ $tgl"
    if ($LASTEXITCODE -ne 0) { Gagal "git commit." }
}
git push -q origin main
if ($LASTEXITCODE -ne 0) { Gagal "git push. Cek koneksi internet / login GitHub (gh auth login)." }
& python "$GAB\Tools\selaraskan_repo.py" "$REPO" --commit      # simpan versi lokal ini sebagai acuan upload berikutnya

Write-Host ""
Write-Host "BERHASIL diupload ($tgl)." -ForegroundColor Green
Write-Host "Online dalam +-1 menit: https://he-mmj.github.io/  (halaman utama)"
Write-Host "                       https://he-mmj.github.io/dashboard-mmj/"
exit 0
