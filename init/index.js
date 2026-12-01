const mongoose = require("mongoose");
const initData = require("./data.js")
const Listing = require("../model/listing.js");

let mongoUrl = "mongodb://127.0.0.1:27017/airbnb";

main()
  .then(() => {
    console.log("Connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });
async function main() {
  await mongoose.connect(mongoUrl);
}

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map( (obj) => ({...obj, owner : "6af389562f847b3dd757c0ca"}));
    await Listing.insertMany(initData.data);
    console.log("Data was initialized.");
}

initDB();