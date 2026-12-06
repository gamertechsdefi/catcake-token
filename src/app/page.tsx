import Link from "next/link";
import Hero from "@/components/Hero";
import About from "@/components/About";
import HowToBuy from "@/components/Howtobuy";
import Faq from "@/components/Faq";
import Tokenomics from "@/components/Tokenomics";
import CakeScroll from "@/components/cake/CakeScroll";
import LevelSection from "@/components/cake/LevelSection";
import { FaTelegram, FaXTwitter } from "react-icons/fa6";

const CA = "0x8489c022a10a8d2a65eb5aF2b0E4aE0191e7916D";

export default function Home() {
  return (
    <>
      <CakeScroll />

      <div className="relative z-10">
        <Hero ca={CA} />

        <About />
        <Tokenomics />
        <HowToBuy />
        <Faq />

        <LevelSection id="community" level={5}>
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <h3 className="font-[family-name:var(--font-chewy)] text-4xl md:text-5xl">You love Cakes too? 🍒</h3>
            <p className="mt-2 text-red-950/80">The cake is complete. Join the Community to hang out with more Cats that love cakes.</p>
            <div className="mt-6 flex flex-row gap-6">
              <Link href="https://x.com/catcaketoken" target="_blank" aria-label="X / Twitter" className="btn-3d btn-dark btn-round btn-lg !p-4">
                <FaXTwitter className="h-7 w-7" />
              </Link>
              <Link href="https://t.me/catcaketokencct" target="_blank" aria-label="Telegram" className="btn-3d btn-dark btn-round btn-lg !p-4">
                <FaTelegram className="h-7 w-7" />
              </Link>
            </div>
          </div>
        </LevelSection>

        {/* room to admire the finished cake */}
        <footer className="px-6 pb-28 pt-[40vh] text-center text-sm text-yellow-100/70 md:pl-[8vw] md:text-left">
          <h1 className="text-2xl text-yellow-400">CatCake Token</h1>
          <p>© {new Date().getFullYear()} CatCake. All rights reserved.</p>
        </footer>
      </div>
    </>
  );
}
