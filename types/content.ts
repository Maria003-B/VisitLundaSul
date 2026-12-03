import type { Language } from "@/app/components/language-provider";

export type LocalizedText = Record<Language, string>;
export type Coordinates = [number, number];

export type Municipality = {
  id: string;
  name: string;
  area: string;
  population?: number;
  populationYear?: number;
  description: LocalizedText;
  coordinates: Coordinates;
  image: string;
};

export type Destination = {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  municipality: string;
  description: LocalizedText;
  image: string;
  focal?: string;
  coordinates: Coordinates;
};

export type LocalBusiness = {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  municipality: string;
  description: LocalizedText;
  image: string;
  coordinates: Coordinates;
};

export type NewsItem = {
  id: string;
  category: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  date: LocalizedText;
  image: string;
  source?: SourceReference;
};

export type SourceReference = {
  name: string;
  url: string | null;
};

export type ProvincialEvent = {
  id: string;
  title: LocalizedText;
  date: LocalizedText;
  venue: LocalizedText;
  registrationUrl?: string;
};

export type GalleryItem = {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  image: string;
  alt: LocalizedText;
  focal?: string;
};

export type Testimonial = {
  id: string;
  role: LocalizedText;
  quote?: LocalizedText;
};
