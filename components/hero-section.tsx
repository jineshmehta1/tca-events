"use client";

import { Button } from "@/components/ui/button";
import {
  Trophy,
  Calendar,
  MapPin,
  ChevronRight,
  Crown,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselImages = [
    "/slider1.jpg",
    "/slider3.jpg",
    "/hero-5.jpg",
    "/hero.jpeg",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  return (
    <section
      id="home"
      className="relative min-h-[88vh] flex items-center overflow-hidden bg-white text-slate-900 pt-28 pb-16 border-b border-slate-100"
    >
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2.5 bg-amber-50 px-4 py-2 rounded-full border border-amber-200">
              <div className="w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center">
                <Crown className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-amber-900">
                Telangana&apos;s Official Chess Tournament Hub
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900">
                Compete, Conquer &amp;{" "}
                <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-amber-600 bg-clip-text text-transparent">
                  Rise in Ratings
                </span>
              </h1>
              <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                Discover FIDE-rated classical, rapid, blitz, and age-category
                chess tournaments across Hyderabad and all 33 districts of
                Telangana.
              </p>
              <div className="inline-flex items-center gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 text-sm text-blue-950">
                <GraduationCap className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span>
                  We also provide{" "}
                  <strong className="text-blue-700">
                    year-round Online &amp; Offline Chess Training
                  </strong>{" "}
                  for all skill levels.
                </span>
              </div>
            </div>

            {/* Key Highlights */}
            <div className="grid grid-cols-3 gap-4 pt-1 max-w-lg">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <Trophy className="w-5 h-5 text-amber-500 mb-1" />
                <div className="text-sm font-bold text-slate-900">FIDE &amp; State</div>
                <div className="text-xs text-slate-500">Rated Events</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <MapPin className="w-5 h-5 text-blue-600 mb-1" />
                <div className="text-sm font-bold text-slate-900">33 Districts</div>
                <div className="text-xs text-slate-500">Across Telangana</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <Calendar className="w-5 h-5 text-emerald-600 mb-1" />
                <div className="text-sm font-bold text-slate-900">Live Updates</div>
                <div className="text-xs text-slate-500">Weekly Schedule</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link href="/events">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-base px-8 py-6 rounded-xl shadow-lg"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Explore Tournaments
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-900 border-slate-300 font-semibold text-base px-8 py-6 rounded-xl"
                >
                  Training Courses
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Showcase */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-2xl aspect-[4/3] bg-slate-100">
              {carouselImages.map((src, idx) => (
                <Image
                  key={src}
                  src={src}
                  alt={`Telangana Chess Tournament ${idx + 1}`}
                  fill
                  className={`object-cover transition-opacity duration-700 ${
                    currentSlide === idx ? "opacity-100" : "opacity-0"
                  }`}
                  priority={idx === 0}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

              {/* Emblem Badge Overlay */}
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-amber-300 flex-shrink-0">
                    <Image
                      src="/logo.jpeg"
                      alt="Telangana Chess Events Crest"
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">
                      Telangana Chess Events
                    </p>
                    <p className="text-xs text-slate-600">
                      Tournaments &amp; Year-Round Chess Training
                    </p>
                  </div>
                </div>
                <Link
                  href="/events"
                  className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-2 rounded-lg transition-colors"
                >
                  View All
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
