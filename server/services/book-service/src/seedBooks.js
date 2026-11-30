
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/database.js";
import Book from "./models/Book.js";

dotenv.config();

const books = [
  {
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    description: "A young wizard discovers his magical abilities and begins his adventure at Hogwarts School of Witchcraft and Wizardry.",
    price: 15.99,
    category: "Fantasy",
    image: "https://i.pinimg.com/1200x/10/36/03/103603cfb9681d280af6cef1de9cb7bb.jpg",
    stock: 20
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    description: "Bilbo Baggins joins a group of dwarves on an exciting journey to reclaim their treasure from a dragon.",
    price: 14.99,
    category: "Fantasy",
    image: "https://i.pinimg.com/736x/ec/92/b5/ec92b5f8b9e8380b93e5a2f4598cf65c.jpg",
    stock: 15
  },
  {
    title: "The Fellowship of the Ring",
    author: "J.R.R. Tolkien",
    description: "Frodo begins a dangerous journey to destroy a powerful ring and save Middle-earth.",
    price: 18.50,
    category: "Fantasy",
    image: "https://i.pinimg.com/1200x/af/e3/ec/afe3ec4670632b3ab8d34234491b765b.jpg",
    stock: 12
  },
  {
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    description: "A gifted young man tells the story of his life, his magical education, and his search for answers.",
    price: 17.99,
    category: "Fantasy",
    image: "https://i.pinimg.com/1200x/e6/ab/e3/e6abe3a6b212011c7a0b0c7657cc8044.jpg",
    stock: 10
  },
  {
    title: "A Game of Thrones",
    author: "George R.R. Martin",
    description: "Several powerful families fight for control of the Iron Throne in a world filled with political conflicts, secrets, and danger.",
    price: 19.99,
    category: "Fantasy",
    image: "https://i.pinimg.com/736x/3f/4c/47/3f4c47a8d54e9568e27fd2247cba635a.jpg",
    stock: 18
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description: "Elizabeth Bennet navigates love, family expectations, and misunderstandings while meeting Mr. Darcy.",
    price: 10.99,
    category: "Romance",
    image: "https://i.pinimg.com/736x/79/c9/fa/79c9fa1890b122188f9f8066c6ab724a.jpg",
    stock: 20
  },
  {
    title: "The Notebook",
    author: "Nicholas Sparks",
    description: "A romantic story about two people whose love survives challenges, distance, and the passing of time.",
    price: 12.99,
    category: "Romance",
    image: "https://i.pinimg.com/736x/63/87/24/6387241f804bb48185148149b35c5726.jpg",
    stock: 15
  },
  {
    title: "The Fault in Our Stars",
    author: "John Green",
    description: "Two teenagers meet at a support group and develop a deep relationship while facing difficult challenges.",
    price: 13.50,
    category: "Romance",
    image: "https://i.pinimg.com/1200x/97/6c/3b/976c3b589a6d00a0c2b86714fc33b337.jpg",
    stock: 14
  },
  {
    title: "Me Before You",
    author: "Jojo Moyes",
    description: "A young woman becomes a caregiver for a man whose life changes after an accident, and they form an unexpected bond.",
    price: 14.99,
    category: "Romance",
    image: "https://i.pinimg.com/236x/ca/e4/c7/cae4c7e347b6c91a7bf5c9eec4872c04.jpg",
    stock: 11
  },
  {
    title: "The Love Hypothesis",
    author: "Ali Hazelwood",
    description: "A university researcher starts a fake relationship with a professor, but their pretend romance becomes complicated.",
    price: 16.99,
    category: "Romance",
    image: "https://i.pinimg.com/736x/91/a3/03/91a30344a24638d954a94eb460b82397.jpg",
    stock: 16
  },
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    description: "A journalist and a skilled hacker investigate a mysterious disappearance connected to a wealthy family.",
    price: 16.99,
    category: "Mystery, Thrillers & Crime",
    image: "https://i.pinimg.com/736x/5b/34/01/5b340115f2e001cfb45215ec22cd7999.jpg",
    stock: 13
  },
  {
    title: "Gone Girl",
    author: "Gillian Flynn",
    description: "When a woman disappears, her husband becomes the center of a disturbing investigation full of secrets and unexpected twists.",
    price: 15.99,
    category: "Mystery, Thrillers & Crime",
    image: "https://i.pinimg.com/736x/97/a4/38/97a438ba639ebc1cd01334f216aac68c.jpg",
    stock: 17
  },
  {
    title: "And Then There Were None",
    author: "Agatha Christie",
    description: "Ten strangers are invited to an isolated island where mysterious events begin to reveal a deadly secret.",
    price: 11.99,
    category: "Mystery, Thrillers & Crime",
    image: "https://i.pinimg.com/736x/f0/6d/1d/f06d1d6ded975b05508c97c796011349.jpg",
    stock: 20
  },
  {
    title: "The Martian",
    author: "Andy Weir",
    description: "An astronaut becomes stranded on Mars and must use science, creativity, and determination to survive.",
    price: 16.99,
    category: "Science Fiction",
    image: "https://i.pinimg.com/736x/88/75/40/887540d3aaec7b314ae8c8b422b11f09.jpg",
    stock: 14
  },
  {
    title: "1984",
    author: "George Orwell",
    description: "A man lives in a society controlled by an authoritarian government that watches its citizens constantly.",
    price: 11.99,
    category: "Science Fiction",
    image: "https://i.pinimg.com/1200x/6f/cf/76/6fcf76874ffe4ba02a7c23fac931d17c.jpg",
    stock: 20
  },
  {
    title: "Fahrenheit 451",
    author: "Ray Bradbury",
    description: "In a future society where books are forbidden, a fireman begins questioning the world around him.",
    price: 12.50,
    category: "Science Fiction",
    image: "https://i.pinimg.com/736x/20/8f/0c/208f0c0f602b0557efbe9800f6414d08.jpg",
    stock: 13
  },
  {
    title: "Ender's Game",
    author: "Orson Scott Card",
    description: "A gifted child is trained at a space military academy to prepare for a possible alien invasion.",
    price: 14.99,
    category: "Science Fiction",
    image: "https://i.pinimg.com/736x/c6/e9/56/c6e956e1cc041ea8c65813814ca94f72.jpg",
    stock: 16
  }
];

async function seedBooks() {
  try {
    await connectDB();

    for (const book of books) {
      await Book.updateOne(
        {
          title: book.title,
          category: book.category
        },
        {
          $set: book
        },
        {
          upsert: true,
          runValidators: true
        }
      );
    }

    console.log(`${books.length} books seeded successfully.`);
  } catch (error) {
    console.error("Failed to seed books:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedBooks();
