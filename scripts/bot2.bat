 :loop
 tasklist  | findstr "node"
if NOT "%ERRORLEVEL%" == "0" node app.js
 timeout /t 10
 goto loop