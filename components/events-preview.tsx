"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  MapPin,
  Trophy,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Tournament {
  id: string;
  title: string;
  category: string;
  status: string;
  date: string;
  time: string;
  location: string;
  district: string;
  prizePool: string;
  entryFee: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}

export function EventsPreview() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.tournaments)) {
          setTournaments(data.tournaments.slice(0, 3));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 md:py-20 bg-gray-50">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Live Tournament Calendar</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Upcoming Chess Tournaments
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Register for upcoming FIDE-rated, rapid, blitz, and youth chess
            tournaments posted directly by our tournament directors.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 rounded-2xl bg-white border border-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : tournaments.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center max-w-2xl mx-auto">
            <Trophy className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              New Tournaments Coming Soon
            </h3>
            <p className="text-gray-600 mb-6">
              Tournament announcements posted from the admin panel will appear
              here automatically.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/events">
                <Button variant="outline">View Events Page</Button>
              </Link>
              <Link href="/admin">
                <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                  Post Tournament (Admin)
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tournaments.map((event) => (
              <Card
                key={event.id}
                className="group overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                  <Image
                    src={event.imageUrl || "/chess-tournament.png"}
                    alt={event.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge className="bg-amber-500 text-slate-950 font-semibold capitalize">
                      {event.category}
                    </Badge>
                    {event.featured && (
                      <Badge className="bg-blue-600 text-white">Featured</Badge>
                    )}
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <CardTitle className="text-xl font-bold text-gray-900 line-clamp-1">
                    {event.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {event.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-sm text-gray-600 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>
                        {new Date(event.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span className="line-clamp-1">
                        {event.location} ({event.district})
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-500 block">Prize Pool</span>
                      <span className="font-bold text-emerald-700">
                        {event.prizePool}
                      </span>
                    </div>
                    <Link href="/events">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                        Details <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link href="/events">
            <Button
              size="lg"
              className="bg-slate-900 hover:bg-slate-800 text-white px-8 rounded-xl"
            >
              View All Tournaments
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
