# OP Sahayi

A Malayalam-first voice assistant that books OP tickets at Kerala government hospitals. Patients describe their symptom in Malayalam or English, confirm the recommended department, pick a hospital and day, and receive a staggered OP token and arrival time.

No API keys, paid services, or `.env` file are required.

## Run

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in **Chrome**.

To stop the container when finished:

```bash
docker compose down
```

## How to Try Each Flow

You can tap the **🎤** microphone button to speak, or use the **typed-input fallback** box below the buttons (you can also switch between `മലയാളം` and `English` in the top-right dropdown).

### 1. Standard OP Booking Flow (`symptom -> dept confirm -> hospital -> day -> confirm -> token`)
- Malayalam example:
  1. `"മുട്ടിന് വേദന"` (Knee pain) -> suggests Orthopaedics (`എല്ല് വിഭാഗം`)
  2. `"അതെ"` (Yes) -> asks for hospital
  3. `"കൊല്ലം"` (Kollam) -> shows available tokens for tomorrow and day after
  4. `"നാളെ"` (Tomorrow) -> asks final confirmation
  5. `"അതെ"` (Yes) -> issues a Token number and staggered arrival time
- English example: `"knee pain"` -> `"yes"` -> `"Kollam"` -> `"tomorrow"` -> `"yes"`.

### 2. Typed-Input Fallback
- If your device has no microphone or mic permission is denied, type any response directly in the input field (`Type here if the mic is not working`) and press **Send**.
- The full booking, emergency, and full-slot flows work identically through typed input without triggering mic timeout loops.

### 3. Emergency Flow (`Call 108`)
- At any step, say or type an emergency phrase such as `"നെഞ്ചുവേദന"`, `"നെഞ്ച്"`, `"ശ്വാസം"`, `"ചോര"`, `"ബോധം"`, `"chest pain"`, `"chest"`, `"breathing"`, `"bleeding"`, `"unconscious"`, or `"stroke"`.
- Booking stops immediately, an emergency warning card appears, and a red **Call 108** (`tel:108`) button is shown.

### 4. Full-Slot Handling (`Karunagappally + Orthopaedics + tomorrow`)
- The slot for **Karunagappally** (`കരുനാഗപ്പള്ളി`) + **Orthopaedics** (`മുട്ടിന് വേദന` / `knee pain`) + **tomorrow** (`നാളെ` / `tomorrow`) is seeded at full capacity (`20/20`).
- Selecting `tomorrow` notifies you that the day is full and prompts for another day.
- Responding `"മറ്റന്നാൾ"` or `"day after tomorrow"` selects day 2 and completes the booking.

### 5. My Bookings & Cancellation
- Every token booked in the session appears in the **My bookings** (`എന്റെ ബുക്കിംഗുകൾ`) panel with hospital, department, day, token number, and arrival time (saved in `localStorage`).
- Clicking **Cancel** (`റദ്ദാക്കുക · Cancel`) sends `POST /api/cancel`, frees the token on the server, updates availability, and removes the entry from the list.

### Debug Panel
- Tap or click the **OP സഹായി** title 3 times to toggle the debug transcript/state panel.

## API Endpoints

- `GET /api/health` — service status, capacity, supported hospitals and departments
- `GET /api/availability?hospital=<id>&dept=<id>` — remaining tokens for days `1`, `2`, `3`
- `POST /api/book` — body `{ "hospital", "dept", "day" }`; returns `{ token, left, hospital, dept, day }` or `409` when full
- `POST /api/cancel` — body `{ "hospital", "dept", "day", "token" }`; frees the token and returns updated `left` count

## Limitations

- **Needs Chrome:** Voice input relies on the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which works best in Google Chrome (Android Chrome gives the best Malayalam recognition). Firefox and many desktop/non-Chrome browsers do not support it; use the typed-input fallback there.
- **Mic needs `localhost` or HTTPS:** Browsers block microphone access over plain HTTP on non-localhost origins. Run on `http://localhost:3000` or behind HTTPS.
- **Malayalam voice output depends on the device:** Spoken replies use `window.speechSynthesis`. Whether Malayalam audio plays depends on whether a Malayalam TTS voice (`ml-IN`) is installed on the user's OS/device. All prompts are always displayed on screen.
- **In-memory backend state:** Bookings on the server are stored in memory for demo purposes and reset when the container restarts.
