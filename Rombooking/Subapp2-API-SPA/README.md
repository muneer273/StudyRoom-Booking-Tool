# StudyRoom – Subapp 2 (ASP.NET Core 10 Web API + React)

ITPE3200 exam project, Group 20: Rached (raalk9444), Muneer (muala4693), Khalid (Khabd2455).
A study room booking tool built with a Web API and a React single-page app. Works independently of Subapp 1.

## Requirements

- .NET SDK 10.0
- Node.js 22 or newer (tested with 25.8) and npm

## Run

Start the API and the client in two terminals.

```bash
# Terminal 1: API on http://localhost:5090
cd Subapp2-API-SPA/StudyRoomBooking.Api
dotnet run

# Terminal 2: React client on http://localhost:5173
cd Subapp2-API-SPA/studyroom-client
npm install
npm run dev
```

Open http://localhost:5173. The SQLite database is created with demo data on first start.
To reset the data, stop the API and delete StudyRoomBookingApi.db.

## Demo accounts

| Role    | Email               | Password    |
| ------- | ------------------- | ----------- |
| Admin   | admin@studyroom.no  | Admin1234   |
| Student | ingrid@studyroom.no | Student1234 |
| Student | amir@studyroom.no   | Student1234 |

New users can also register in the app.

## More information

See the project documentation (ITPE3200-Eksamen.pdf) for architecture, features, design decisions and sources.
