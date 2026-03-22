# 📋 TASKMASTER

Hệ thống quản lý task cá nhân offline-first, sync Google Drive, thông báo Telegram.

## 🌐 Live App

👉 **https://phu-lu.github.io/github.io/**

## Kiến trúc

```
📱 Phone (PWA — https://phu-lu.github.io/github.io/)
       ↕ Google Drive API (5G, tự động mỗi 5 phút)
☁️  Google Drive (taskmaster_tasks.json)
       ↕ pull/push mỗi 1 giờ
💻 Laptop (Flask + cron job + Telegram)
```

## Tính năng

- **Offline-first** — thêm task khi không có mạng, tự sync khi có mạng lại
- **PWA** — cài lên home screen phone như app thật, load offline
- **Google Drive sync** — đồng bộ 2 chiều giữa phone và laptop tự động
- **Cron job** — tự động xử lý task theo priority (HIGH → MEDIUM → LOW) mỗi giờ
- **Telegram** — nhắc nhở task pending theo lịch định sẵn
- **Ngrok** — truy cập laptop từ xa nếu cần

## Cấu trúc repo

```
task-master-cronjob/        ← repo private (laptop server)
├── app.py                  ← Flask server + cron + Drive sync
├── config.json             ← Cấu hình Telegram, Drive, cron (không commit)
├── requirements.txt
├── token.json              ← OAuth token laptop (không commit)
├── tasks.json              ← Local backup (không commit)
├── tasks.log               ← Activity log (không commit)
├── start_taskmaster.bat    ← Khởi động Flask + ngrok 1 click
├── SETUP.md
├── templates/
│   └── index.html
└── static/
    ├── manifest.json
    ├── sw.js
    ├── icon-192.png
    └── icon-512.png

github.io/                  ← repo public (GitHub Pages)
├── index.html              ← PWA app
├── manifest.json
├── sw.js
├── icon-192.png
└── icon-512.png
```

## Cài đặt laptop

### 1. Cài thư viện
```bash
pip install -r requirements.txt
```

### 2. Cấu hình `config.json`
```json
{
  "telegram": {
    "bot_token": "YOUR_BOT_TOKEN",
    "chat_id": "YOUR_CHAT_ID",
    "notify_interval_hours": 0.5,
    "notify_priorities": ["HIGH", "MEDIUM"],
    "enabled": true
  },
  "google_drive": {
    "client_id": "YOUR_DESKTOP_CLIENT_ID.apps.googleusercontent.com",
    "client_secret": "YOUR_CLIENT_SECRET",
    "sync_interval_hours": 1
  },
  "cron": {
    "process_interval_hours": 1
  }
}
```

### 3. Setup Google Drive (1 lần duy nhất)
```bash
python app.py --setup-drive
```
Browser tự mở → đăng nhập Google → lưu `token.json` vĩnh viễn.

### 4. Chạy server
```bash
# Chạy thủ công
python app.py

# Hoặc double-click để chạy Flask + ngrok cùng lúc
start_taskmaster.bat
```

## Cài đặt phone

1. Mở Chrome → vào `https://phu-lu.github.io/github.io/`
2. Điền **Web Client ID** vào ô Google Drive → bấm **Lưu**
3. Bấm **Đăng nhập Drive** → chọn Gmail → chấp nhận quyền
4. Menu Chrome → **Add to Home Screen** → cài như app thật

## Google Cloud Setup

Cần 2 OAuth Client ID:

| Loại | Dùng cho |
|---|---|
| **Desktop app** | `config.json` → `python app.py --setup-drive` |
| **Web application** | Ô Client ID trên giao diện web |

**Web application** cần khai báo:
- Authorized JavaScript origins: `https://phu-lu.github.io`
- Authorized redirect URIs: `https://phu-lu.github.io/github.io/`

## Ngrok (tùy chọn)

Dùng khi muốn truy cập laptop từ xa:
```bash
ngrok http --url=hipper-nondefinably-mica.ngrok-free.dev 5000
```

## API Endpoints

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/ping` | Health check |
| GET | `/api/tasks` | Lấy tất cả tasks |
| POST | `/api/tasks` | Thêm task |
| PUT | `/api/tasks/:id` | Cập nhật task |
| DELETE | `/api/tasks/:id` | Xóa task |
| POST | `/api/trigger` | Trigger cron thủ công |
| POST | `/api/drive/sync` | Sync Drive thủ công |
| GET | `/api/logs` | Xem 50 dòng log gần nhất |
| POST | `/api/notify/test` | Test Telegram |

## .gitignore

```
token.json
tasks.json
tasks.log
config.json
__pycache__/
*.pyc
```
