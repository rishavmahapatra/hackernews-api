const express = require("express");
const { createClient } = require("redis");
const app = express();

const PORT = 3000;

const redisClient = createClient({
  url: "redis://redis:6379",
});

const topStories = async () => {
  const res = await fetch(
    "https://hacker-news.firebaseio.com/v0/newstories.json",
  );
  const data = await res.json();
  console.log("top-story ids fetched");
  return data;
};
async function storyById(id) {
  const res = await fetch(
    `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
  );
  const body = await res.json();
  console.log(`top-story-detail of id-${id} fetched`);
  return body;
}
app.get("/top-stories", async (req, res) => {
  const cachedStories = await redisClient.get("top-stories");

  if (cachedStories) {
    console.log("served from redis")
    
    return res.json(JSON.parse(cachedStories));
  } 
    const stories = (await topStories()).slice(0, 10);
    const data = stories.map((id) => storyById(id));
    const result = await Promise.all(data);

await redisClient.set("top-stories",JSON.stringify(result),
    {
        EX: 900
    });

res.json(result);
  }
);

async function startServer() {
  await redisClient.connect();

  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

startServer();
