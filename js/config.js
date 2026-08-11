/* Where the quiz relay lives.
   Leave EMPTY when the relay itself serves these pages (the normal setup —
   run server/server.js and open the address it prints).
   Set it to a deployed relay origin to serve the pages from anywhere else,
   e.g. window.QUIZ_SERVER = "https://azaadi-quiz.up.railway.app";
   A ?srv=<origin> query parameter overrides this at runtime. */
window.QUIZ_SERVER = "";
