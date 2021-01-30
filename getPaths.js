import fs from "fs";

export const getPaths = (token2address) => {
  let pathList = JSON.parse(fs.readFileSync("pathlist.json"));
  var paths = pathList[token2address];
  for (let n = 0; n < paths.length; n++) {
    console.log("path" + n + " " + paths[n]);
  }
};

console.log("paths for " + "0x6b175474e89094c44da98b954eedeac495271d0f" + ": ");
getPaths("0x6b175474e89094c44da98b954eedeac495271d0f");
