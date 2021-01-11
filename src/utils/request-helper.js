import request from "request";

export const doRequest = async (url) => {
  return new Promise(function (resolve, reject) {
    request(url, function (error, res, body) {
      if (!error) {
        resolve(body);
      } else {
        reject(error);
      }
    });
  });
}