# StudyRoom – Subapp 1 (ASP.NET Core 10 MVC)

ITPE3200 exam project, Group 20: Rached (raalk9444), Muneer (muala4693), Khalid (Khabd2455).
A study room booking tool built with ASP.NET Core MVC. Node.js is not used in Subapp 1.

## Requirements

- .NET SDK 10.0
- Internet access (Bootstrap, icons and fonts are loaded from the web)

## Run

```bash
cd Subapp1-MVC/StudyRoomBooking
dotnet run
```

Open http://localhost:5080. The SQLite database is created with demo data on first start.
To reset the data, stop the app and delete StudyRoomBooking.db.

## Unit tests

```bash
cd Subapp1-MVC
dotnet test
```

21 unit tests (8 positive, 13 negative) using xUnit and Moq.

## Demo accounts

| Role    | Email               | Password    |
| ------- | ------------------- | ----------- |
| Admin   | admin@studyroom.no  | Admin1234   |
| Student | ingrid@studyroom.no | Student1234 |
| Student | amir@studyroom.no   | Student1234 |

New users can also register in the app.

## Known limitation

A session that has already started cannot be edited, because the start time may not be in the past.

## More information

See the project documentation (ITPE3200-Eksamen.pdf) for architecture, features, design decisions and sources.
