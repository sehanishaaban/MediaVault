import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Check if already seeded
  const existing = await prisma.user.findUnique({
    where: { email: "demo@mediavault.app" },
  });

  if (existing) {
    console.log("Seed data already exists, skipping.");
    return;
  }

  // Create demo user
  const password = await bcrypt.hash("demo123", 12);
  const user = await prisma.user.create({
    data: {
      email: "demo@mediavault.app",
      username: "demo",
      name: "Demo User",
      password,
      bio: "Media enthusiast and collector",
      isPublic: true,
    },
  });

  // Seed some media items
  const mediaItems = [
    {
      title: "The Shawshank Redemption",
      type: "movie",
      creator: "Frank Darabont",
      releaseDate: "1994",
      genre: "Drama",
      description: "A banker convicted of uxoricide forms a friendship over a quarter century with a hardened convict.",
      rating: 9.5,
      status: "completed",
      coverImage: "https://m.media-amazon.com/images/M/MV5BMDAyY2FhYjctNDc5OS00MDNlLThiMGUtY2UxYWVkNGY2ZjljXkEyXkFqcGc@._V1_.jpg",
    },
    {
      title: "The Dark Knight",
      type: "movie",
      creator: "Christopher Nolan",
      releaseDate: "2008",
      genre: "Action, Crime, Drama",
      description: "When a menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      rating: 9.0,
      status: "completed",
      coverImage: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_.jpg",
    },
    {
      title: "Elden Ring",
      type: "game",
      creator: "FromSoftware",
      releaseDate: "2022",
      genre: "Action RPG, Open World",
      description: "An action RPG set in a vast open world, created by Hidetaka Miyazaki and George R.R. Martin.",
      rating: 9.5,
      status: "completed",
      platform: "PC",
    },
    {
      title: "The Legend of Zelda: Tears of the Kingdom",
      type: "game",
      creator: "Nintendo",
      releaseDate: "2023",
      genre: "Action-Adventure",
      rating: 9.0,
      status: "currently_using",
      platform: "Nintendo Switch",
    },
    {
      title: "OK Computer",
      type: "music",
      creator: "Radiohead",
      releaseDate: "1997",
      genre: "Alternative Rock, Art Rock",
      description: "The third studio album by the English rock band Radiohead.",
      rating: 10,
      status: "owned",
      platform: "Vinyl",
    },
    {
      title: "To Pimp a Butterfly",
      type: "music",
      creator: "Kendrick Lamar",
      releaseDate: "2015",
      genre: "Hip Hop, Jazz Rap, Funk",
      rating: 9.5,
      status: "owned",
    },
    {
      title: "Dune",
      type: "book",
      creator: "Frank Herbert",
      releaseDate: "1965",
      genre: "Science Fiction",
      description: "Set in the distant future, the novel tells the story of young Paul Atreides on the desert planet Arrakis.",
      rating: 9.0,
      status: "completed",
      platform: "Kindle",
    },
    {
      title: "Breaking Bad",
      type: "tv_show",
      creator: "Vince Gilligan",
      releaseDate: "2008",
      genre: "Crime, Drama, Thriller",
      description: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine.",
      rating: 10,
      status: "completed",
    },
    {
      title: "Cyberpunk 2077",
      type: "game",
      creator: "CD Projekt Red",
      releaseDate: "2020",
      genre: "Action RPG, Open World",
      rating: 8.0,
      status: "owned",
      platform: "PC",
    },
    {
      title: "Project Hail Mary",
      type: "book",
      creator: "Andy Weir",
      releaseDate: "2021",
      genre: "Science Fiction",
      rating: 9.0,
      status: "wishlist",
    },
  ];

  for (const item of mediaItems) {
    await prisma.media.create({
      data: {
        ...item,
        userId: user.id,
        tags: {
          create: item.genre
            .split(",")
            .map((g) => g.trim().toLowerCase())
            .slice(0, 3)
            .map((name) => ({ name })),
        },
      },
    });
  }

  // Create a public collection
  const collection = await prisma.collection.create({
    data: {
      name: "All-Time Favorites",
      description: "My absolute favorite media across all categories",
      isPublic: true,
      userId: user.id,
    },
  });

  // Add some items to the collection
  const topRated = await prisma.media.findMany({
    where: { userId: user.id, rating: { gte: 9 } },
    take: 5,
  });

  for (const media of topRated) {
    await prisma.collectionItem.create({
      data: { collectionId: collection.id, mediaId: media.id },
    });
  }

  console.log("Seed complete! Demo account: demo@mediavault.app / demo123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
