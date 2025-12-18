import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-800 to-indigo-900 text-white font-montserrat animate-background-pan">
      <main className="text-center p-4">
        <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight">
          Kahoot!
        </h1>
        <p className="mt-4 text-xl md:text-2xl text-indigo-200">
          Single Player Edition
        </p>
        <Link href="/play" className="mt-12 inline-block bg-white text-purple-800 font-bold py-3 px-8 md:py-4 md:px-10 rounded-full text-2xl md:text-3xl transition-transform transform hover:scale-110 shadow-lg">
            Start Game
        </Link>
      </main>
    </div>
  );
}
