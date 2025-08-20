// hash.js
// const bcrypt = require("bcrypt");

// const password = "0852114477";
// const saltRounds = 10;

// bcrypt.hash(password, saltRounds, (err, hash) => {
//   if (err) throw err;
//   console.log("Hash 0852114477:", hash);
// });


const bcrypt = require("bcryptjs");

const hash = "$2b$10$g78BUxLrYd8DPHCA/mOm4eaB7go2TqxkQLA5WPMPM/92zO1KAL1J2"; // ambil dari DB
bcrypt.compare("0852114477", hash).then(console.log);
