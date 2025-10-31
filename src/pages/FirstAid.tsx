import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Ambulance, Search } from "lucide-react";

const firstAidTopics = [
  {
    title: "Cuts and Scrapes",
    steps: [
      "Stop the bleeding by applying gentle pressure with a clean cloth.",
      "Clean the wound with water.",
      "Apply an antibiotic ointment to prevent infection.",
      "Cover the wound with a bandage.",
    ],
  },
  {
    title: "Burns",
    steps: [
      "Cool the burn with cool (not cold) running water for 10-15 minutes.",
      "Cover the burn with a sterile gauze bandage.",
      "Take an over-the-counter pain reliever if necessary.",
    ],
  },
  {
    title: "Choking",
    steps: [
      "Give 5 back blows between the person's shoulder blades with the heel of your hand.",
      "Perform 5 abdominal thrusts (Heimlich maneuver).",
      "Alternate between 5 blows and 5 thrusts until the blockage is dislodged.",
    ],
  },
  {
    title: "Sprains",
    steps: [
      "Rest the injured limb.",
      "Ice the area for 20 minutes at a time.",
      "Compress the area with a bandage.",
      "Elevate the injured limb above the heart.",
    ],
  },
  {
    title: "Nosebleeds",
    steps: [
      "Sit upright and lean forward.",
      "Pinch your nostrils shut for 10-15 minutes.",
      "Breathe through your mouth.",
      "Place an ice pack on the bridge of your nose.",
    ],
  },
  {
    title: "Insect Bites",
    steps: [
      "Move to a safe area to avoid more bites.",
      "Remove the stinger if it's still in the skin.",
      "Wash the area with soap and water.",
      "Apply a cold pack to reduce swelling.",
    ],
  },
];

export default function FirstAid() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTopics = firstAidTopics.filter((topic) =>
    topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    topic.steps.some((step) => step.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          <div className="text-center">
            <Ambulance className="h-12 w-12 mx-auto text-primary" />
            <h1 className="text-4xl font-bold mt-4">Basic First Aid</h1>
            <p className="text-muted-foreground mt-2">
              Quick reference for common emergencies. This is not a substitute for professional medical advice.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search first aid topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((topic, index) => (
              <Card key={index} className="border-2">
                <CardHeader>
                  <CardTitle>{topic.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {topic.steps.map((step, i) => (
                      <li key={i} className="flex items-start">
                        <span className="text-primary mr-2">▸</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
            {filteredTopics.length === 0 && searchTerm && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No first aid topics found matching "{searchTerm}".</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
