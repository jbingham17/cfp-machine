import { Metadata } from "next";
import { notFound } from "next/navigation";
import { BracketView } from "@/components/bracket/BracketView";

interface BracketPageProps {
  params: Promise<{ id: string }>;
}

// Generate metadata for OG tags (iMessage/social sharing)
export async function generateMetadata(
  { params }: BracketPageProps
): Promise<Metadata> {
  const { id } = await params;
  
  // TODO: Fetch bracket data from Convex
  // For now, using placeholder metadata
  const bracket: {
    cfpRankings?: {
      top4Byes?: Array<{ team: string }>;
    };
  } | null = null; // await getBracket(id);
  
  if (!bracket) {
    return {
      title: "CFP Bracket Not Found",
      description: "The requested bracket could not be found.",
    };
  }

  // Extract top 4 teams for title
  const top4 = bracket?.cfpRankings?.top4Byes || [];
  const top4Names = top4
    .slice(0, 4)
    .map((team) => team.team)
    .join(", ")
    .replace(/'/g, "&apos;");

  const description = `View this College Football Playoff prediction with top 4 teams: ${top4Names || "See the full bracket"}`;
  
  return {
    title: `CFP Prediction: ${top4Names || "College Football Playoff"}`,
    description,
    openGraph: {
      title: `CFP Prediction: ${top4Names || "College Football Playoff"}`,
      description: "College Football Playoff prediction showing the top 4 teams and playoff bracket.",
      type: "website",
      url: `https://cfpmachine.com/bracket/${id}`,
      images: [
        {
          url: `/api/og/bracket/${id}`, // OG image endpoint
          width: 1200,
          height: 630,
          alt: "CFP Bracket Prediction",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `CFP Prediction: ${top4Names || "College Football Playoff"}`,
      description: `View this College Football Playoff prediction`,
      images: [`/api/og/bracket/${id}`],
    },
  };
}

export default async function BracketPage({ params }: BracketPageProps) {
  const { id } = await params;
  
  // TODO: Fetch bracket from Convex
  // const bracket = await getBracket(id);
  
  // For now, return not found
  // if (!bracket) {
  //   notFound();
  // }

  return (
    <div className="container mx-auto px-4 py-8">
      <BracketView bracketId={id} />
    </div>
  );
}

