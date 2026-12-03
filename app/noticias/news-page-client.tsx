"use client";

import Image from "next/image";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  MapPin,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  newsPageCategories,
  newsPageEventCategories,
  newsPageEvents,
  newsPageItems,
  newsPageNotice,
  type NewsPageCategory,
  type NewsPageEvent,
  type NewsPageItem,
} from "@/data/news-page";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import { SiteShell } from "@/app/components/site-shell";
import { useLanguage } from "@/app/components/language-provider";
import { EditorialImageHeader } from "@/components/sections/EditorialImageHeader";
import type { KeyboardEvent, TouchEvent } from "react";

const copy = {
  PT: {
    eyebrow: "Actualidade · Informação oficial",
    title: "Agenda de Eventos Culturais, Turísticos e Empresariais",
    intro: "Acompanhe notícias, publicações oficiais e a agenda provincial.",
    news: "Notícias e informação",
    search: "Pesquisar nos registos",
    source: "Fonte",
    checked: "Consulta",
    readSource: "Abrir fonte",
    noNews: "Não foram encontrados registos.",
    noNewsHelp: "Altere a pesquisa ou seleccione outra categoria.",
    events: "Calendário Provincial",
    eventsIntro: "Consulte os eventos publicados e filtre a agenda por data, categoria ou município.",
    category: "Categoria",
    municipality: "Município",
    period: "Período",
    dateFrom: "Data inicial",
    dateTo: "Data final",
    allPeriods: "Todos os períodos",
    thisMonth: "Este mês",
    nextThirtyDays: "Próximos 30 dias",
    customPeriod: "Intervalo personalizado",
    allCategories: "Todas as categorias",
    allMunicipalities: "Todos os municípios",
    clear: "Limpar filtros",
    noEvents: "Sem eventos publicados",
    noEventsHelp: "Consulte esta secção para acompanhar novas publicações da agenda.",
    calendar: "Calendário mensal",
    calendarHelp: "Seleccione uma data para verificar se existe programação publicada.",
    previousMonth: "Mês anterior",
    nextMonth: "Mês seguinte",
    selectedDate: "Data seleccionada",
    noEventsOnDate: "Sem eventos publicados nesta data.",
    eventsOnDate: "evento(s) publicado(s) nesta data.",
    selectCalendarDate: "Seleccione uma data para filtrar a agenda.",
    invalidDateRange: "A data final deve ser igual ou posterior à data inicial.",
    previousEvent: "Evento anterior",
    nextEvent: "Evento seguinte",
    enlargePoster: "Ampliar cartaz",
    closePoster: "Fechar cartaz ampliado",
    dataNotice: newsPageNotice.PT,
  },
  EN: {
    eyebrow: "Updates · Official information",
    title: "Cultural, Tourism and Business Events Calendar",
    intro: "Follow provincial news, official publications and the events calendar.",
    news: "News and information",
    search: "Search records",
    source: "Source",
    checked: "Checked",
    readSource: "Open source",
    noNews: "No records found.",
    noNewsHelp: "Change your search or select another category.",
    events: "Provincial Calendar",
    eventsIntro: "Browse published events and filter the calendar by date, category or municipality.",
    category: "Category",
    municipality: "Municipality",
    period: "Period",
    dateFrom: "Start date",
    dateTo: "End date",
    allPeriods: "All periods",
    thisMonth: "This month",
    nextThirtyDays: "Next 30 days",
    customPeriod: "Custom date range",
    allCategories: "All categories",
    allMunicipalities: "All municipalities",
    clear: "Clear filters",
    noEvents: "No events have been published",
    noEventsHelp: "Visit this section for new calendar updates.",
    calendar: "Monthly calendar",
    calendarHelp: "Select a date to check for published events.",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    selectedDate: "Selected date",
    noEventsOnDate: "No events published for this date.",
    eventsOnDate: "event(s) published on this date.",
    selectCalendarDate: "Select a date to filter the calendar.",
    invalidDateRange: "The end date must be on or after the start date.",
    previousEvent: "Previous event",
    nextEvent: "Next event",
    enlargePoster: "Enlarge poster",
    closePoster: "Close enlarged poster",
    dataNotice: newsPageNotice.EN,
  },
} as const;

const monthNames = {
  PT: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"],
  EN: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
} as const;

const dayNames = {
  PT: ["D", "S", "T", "Q", "Q", "S", "S"],
  EN: ["S", "M", "T", "W", "T", "F", "S"],
} as const;

const subscribeToMonth = () => () => {};
const getClientMonthSnapshot = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};
const getServerMonthSnapshot = () => "2026-11";

type EventPeriod = "all" | "this-month" | "next-30-days" | "custom";

function toLocalDateString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalise(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function eventCoversDate(event: NewsPageEvent, date: string) {
  return event.date <= date && (event.endDate ?? event.date) >= date;
}

function formatEventDateRange(date: string, endDate: string | undefined, locale: string) {
  const start = new Date(`${date}T12:00:00`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (!endDate || endDate === date) return start;
  const end = new Date(`${endDate}T12:00:00`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `${start} – ${end}`;
}

function eventPosterAlt(event: NewsPageEvent) {
  const date = formatEventDateRange(event.date, event.endDate, "pt-PT");
  const municipality = event.municipality ? `, ${event.municipality}` : "";
  return `Cartaz do evento ${event.title.PT}, ${date}${municipality}.`;
}

export default function NoticiasPageClient({
  publishedNews = [],
  publishedEvents = [],
}: {
  publishedNews?: NewsPageItem[];
  publishedEvents?: NewsPageEvent[];
}) {
  const { language } = useLanguage();
  const text = copy[language];
  const allNews = useMemo(
    () => [...newsPageItems, ...publishedNews],
    [publishedNews],
  );
  const allEvents = useMemo(
    () => [...newsPageEvents, ...publishedEvents],
    [publishedEvents],
  );
  const initialEvent = useMemo(() => {
    const sortedEvents = [...allEvents].sort((a, b) => a.date.localeCompare(b.date));
    const today = toLocalDateString(new Date());
    return sortedEvents.find((event) => (event.endDate ?? event.date) >= today)
      ?? sortedEvents[sortedEvents.length - 1]
      ?? null;
  }, [allEvents]);
  const [activeCategory, setActiveCategory] = useState<NewsPageCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [activeEventCategory, setActiveEventCategory] = useState("");
  const [activeMunicipality, setActiveMunicipality] = useState("");
  const [eventPeriod, setEventPeriod] = useState<EventPeriod>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendarDate, setCalendarDate] = useState<string | null>(initialEvent?.date ?? null);
  const [activeEventId, setActiveEventId] = useState<string | null>(initialEvent?.id ?? null);
  const [openPosterEventId, setOpenPosterEventId] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const currentMonth = useSyncExternalStore(
    subscribeToMonth,
    getClientMonthSnapshot,
    getServerMonthSnapshot,
  );
  const [monthOverride, setMonthOverride] = useState<string | null>(
    initialEvent ? initialEvent.date.slice(0, 7) : null,
  );

  const filteredNews = useMemo(() => {
    const normalisedQuery = normalise(query);
    return allNews.filter((item) => {
      const matchesCategory = activeCategory === "all" || item.category === activeCategory;
      const haystack = normalise(`${item.title.PT} ${item.title.EN} ${item.summary.PT} ${item.summary.EN}`);
      return matchesCategory && (!normalisedQuery || haystack.includes(normalisedQuery));
    });
  }, [activeCategory, allNews, query]);

  const monthKey = monthOverride ?? currentMonth;
  const [year, monthNumber] = monthKey.split("-").map(Number);
  const isInvalidDateRange =
    eventPeriod === "custom" && Boolean(dateFrom && dateTo && dateFrom > dateTo);
  const filteredEvents = useMemo(() => {
    let startDate = "";
    let endDate = "";

    if (eventPeriod === "this-month") {
      const [currentYear, currentMonthNumber] = currentMonth.split("-").map(Number);
      startDate = `${currentMonth}-01`;
      endDate = toLocalDateString(new Date(currentYear, currentMonthNumber, 0));
    } else if (eventPeriod === "next-30-days") {
      const today = new Date();
      startDate = toLocalDateString(today);
      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
      endDate = toLocalDateString(thirtyDaysLater);
    } else if (eventPeriod === "custom") {
      startDate = dateFrom;
      endDate = dateTo;
    }

    if (isInvalidDateRange) return [];
    return allEvents.filter((event) => (
      (!activeEventCategory || event.category === activeEventCategory) &&
      (!activeMunicipality || event.municipality === activeMunicipality) &&
      (!startDate || (event.endDate ?? event.date) >= startDate) &&
      (!endDate || event.date <= endDate)
    ));
  }, [
    activeEventCategory,
    activeMunicipality,
    allEvents,
    currentMonth,
    dateFrom,
    dateTo,
    eventPeriod,
    isInvalidDateRange,
  ]);
  const visibleEvents = useMemo(
    () => selectedDate
      ? filteredEvents.filter((event) => eventCoversDate(event, selectedDate))
      : filteredEvents,
    [filteredEvents, selectedDate],
  );
  const activeEventIndex = visibleEvents.findIndex((event) => event.id === activeEventId);
  const activeEvent = visibleEvents[activeEventIndex >= 0 ? activeEventIndex : 0] ?? null;
  const openPosterEvent = allEvents.find((event) => event.id === openPosterEventId) ?? null;

  const month = new Date(year, monthNumber - 1, 1);
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const leadingDays = month.getDay();
  const calendarDays: (number | null)[] = [
    ...Array.from({ length: leadingDays }, () => null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ];
  const locale = language === "PT" ? "pt-PT" : "en-GB";
  const selectedDateLabel = calendarDate
    ? new Date(`${calendarDate}T12:00:00`).toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const eventsOnCalendarDate = calendarDate
    ? filteredEvents.filter((event) => eventCoversDate(event, calendarDate))
    : [];

  const changeMonth = (amount: number) => {
    const next = new Date(year, monthNumber - 1 + amount, 1);
    setMonthOverride(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
    setSelectedDate(null);
    setCalendarDate(null);
  };

  const clearEventFilters = () => {
    setActiveEventCategory("");
    setActiveMunicipality("");
    setEventPeriod("all");
    setDateFrom("");
    setDateTo("");
    setSelectedDate(null);
    setCalendarDate(null);
    setActiveEventId(null);
  };

  const showEventAt = (index: number) => {
    if (!visibleEvents.length) return;
    const nextIndex = (index + visibleEvents.length) % visibleEvents.length;
    const event = visibleEvents[nextIndex];
    setActiveEventId(event.id);
    setMonthOverride(event.date.slice(0, 7));
    setCalendarDate(event.date);
  };

  const selectCalendarDate = (date: string) => {
    setSelectedDate(date);
    setCalendarDate(date);
    const event = filteredEvents.find((item) => eventCoversDate(item, date));
    if (event) setActiveEventId(event.id);
  };

  const handleCarouselKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showEventAt((activeEventIndex >= 0 ? activeEventIndex : 0) - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showEventAt((activeEventIndex >= 0 ? activeEventIndex : 0) + 1);
    }
  };

  const handleCarouselTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleCarouselTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    const endX = event.changedTouches[0]?.clientX;
    if (startX === null || endX === undefined || Math.abs(endX - startX) < 45) return;
    showEventAt((activeEventIndex >= 0 ? activeEventIndex : 0) + (endX < startX ? 1 : -1));
  };

  useEffect(() => {
    if (!openPosterEventId) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpenPosterEventId(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openPosterEventId]);

  return (
    <SiteShell className="news-page">
      <div className="news-redesign">
        <EditorialImageHeader
          className="news-redesign-hero"
          image="/home/jornal.jpg"
          imageWidth={1200}
          imageHeight={1600}
          imageSizes="(max-width: 680px) 100vw, 55vw"
        >
          <div className="news-redesign-container">
            <p className="news-redesign-eyebrow"><Newspaper size={16} aria-hidden="true" />{text.eyebrow}</p>
            <h1>{text.title}</h1>
            <p>{text.intro}</p>
            <a href="#noticias" className="news-redesign-button">{text.news}<ChevronRight size={16} aria-hidden="true" /></a>
          </div>
        </EditorialImageHeader>

        <section className="news-redesign-container news-redesign-news" id="noticias">
          <div className="news-redesign-heading">
            <div>
              <h2>{text.news}</h2>
            </div>
            <span>{filteredNews.length} / {allNews.length}</span>
          </div>

          <div className="news-redesign-category-list" role="group" aria-label={text.category}>
            {newsPageCategories.map((category) => (
              <button
                type="button"
                key={category.id}
                aria-pressed={activeCategory === category.id}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.label[language]}
              </button>
            ))}
          </div>
          <label className="news-redesign-search">
            <Search size={18} aria-hidden="true" />
            <span className="news-redesign-visually-hidden">{text.search}</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text.search} type="search" />
            {query && <button type="button" onClick={() => setQuery("")} aria-label={text.clear}><X size={15} aria-hidden="true" /></button>}
          </label>

          {filteredNews.length ? (
            <>
              <article className="news-redesign-feature portfolio-card">
                <div className="news-redesign-feature-image">
                  <Image src={filteredNews[0].image} alt="" fill sizes="(max-width: 760px) 100vw, (max-width: 1228px) 50vw, 590px" quality={90} className="object-contain" preload />
                </div>
                <div className="news-redesign-feature-copy">
                  <span>{newsPageCategories.find((category) => category.id === filteredNews[0].category)?.label[language]}</span>
                  <p className="news-redesign-date"><CalendarDays size={15} aria-hidden="true" />{filteredNews[0].dateLabel[language]}</p>
                  <h3 className="portfolio-card-title">{filteredNews[0].title[language]}</h3>
                  <p className="portfolio-card-description">{filteredNews[0].summary[language]}</p>
                  <div className="news-redesign-source">
                    <span>{text.source}: {filteredNews[0].source.name}</span>
                    {filteredNews[0].checkedAt && (
                      <span>{text.checked} · {filteredNews[0].checkedAt}</span>
                    )}
                    <a href={filteredNews[0].source.url ?? undefined} target="_blank" rel="noreferrer">{text.readSource}<ExternalLink size={14} aria-hidden="true" /></a>
                  </div>
                </div>
              </article>
              {filteredNews.length > 1 ? (
                <div className="news-redesign-card-grid portfolio-grid">
                  {filteredNews.slice(1).map((item) => (
                    <article className="news-redesign-card portfolio-card" key={item.id}>
                      <div className="news-redesign-card-image">
                        <Image src={item.image} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1228px) 33vw, 380px" quality={90} className="object-contain" />
                      </div>
                      <div className="news-redesign-card-copy">
                        <span>{newsPageCategories.find((category) => category.id === item.category)?.label[language]}</span>
                        <p className="news-redesign-date"><CalendarDays size={14} aria-hidden="true" />{item.dateLabel[language]}</p>
                        <h3 className="portfolio-card-title">{item.title[language]}</h3>
                        <p className="portfolio-card-description">{item.summary[language]}</p>
                        <div className="news-redesign-source">
                          <span>{text.source}: {item.source.name}</span>
                          {item.checkedAt && <span>{text.checked} · {item.checkedAt}</span>}
                          <a href={item.source.url ?? undefined} target="_blank" rel="noreferrer">{text.readSource}<ExternalLink size={14} aria-hidden="true" /></a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="news-redesign-empty" role="status">
              <Search size={24} aria-hidden="true" />
              <h3>{text.noNews}</h3>
              <p>{text.noNewsHelp}</p>
            </div>
          )}
          {!publishedEvents.length && (
            <p className="news-redesign-notice">{text.dataNotice}</p>
          )}
        </section>

        <section className="news-redesign-agenda" id="agenda">
          <div className="news-redesign-container">
            <div className="news-redesign-heading">
              <div>
                <h2>{text.events}</h2>
                <p>{text.eventsIntro}</p>
              </div>
            </div>
            <div className="news-redesign-event-filters">
              <label>
                <span className="news-redesign-visually-hidden">{text.category}</span>
                <select
                  aria-label={text.category}
                  value={activeEventCategory}
                  onChange={(event) => {
                    setActiveEventCategory(event.target.value);
                    setSelectedDate(null);
                    setCalendarDate(null);
                  }}
                >
                  <option value="">{text.allCategories}</option>
                  {newsPageEventCategories.map((category) => <option key={category.id} value={category.id}>{category.label[language]}</option>)}
                </select>
              </label>
              <label>
                <span className="news-redesign-visually-hidden">{text.municipality}</span>
                <select
                  aria-label={text.municipality}
                  value={activeMunicipality}
                  onChange={(event) => {
                    setActiveMunicipality(event.target.value);
                    setSelectedDate(null);
                    setCalendarDate(null);
                  }}
                >
                  <option value="">{text.allMunicipalities}</option>
                  {officialMunicipalityNames.names.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <label>
                <span className="news-redesign-visually-hidden">{text.period}</span>
                <select
                  aria-label={text.period}
                  value={eventPeriod}
                  onChange={(event) => {
                    setEventPeriod(event.target.value as EventPeriod);
                    setSelectedDate(null);
                    setCalendarDate(null);
                  }}
                >
                  <option value="all">{text.allPeriods}</option>
                  <option value="this-month">{text.thisMonth}</option>
                  <option value="next-30-days">{text.nextThirtyDays}</option>
                  <option value="custom">{text.customPeriod}</option>
                </select>
              </label>
              {eventPeriod === "custom" && (
                <>
                  <label>
                    <span>{text.dateFrom}</span>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(event) => {
                        setDateFrom(event.target.value);
                        setSelectedDate(null);
                        setCalendarDate(null);
                      }}
                    />
                  </label>
                  <label>
                    <span>{text.dateTo}</span>
                    <input
                      type="date"
                      value={dateTo}
                      min={dateFrom || undefined}
                      onChange={(event) => {
                        setDateTo(event.target.value);
                        setSelectedDate(null);
                        setCalendarDate(null);
                      }}
                    />
                  </label>
                </>
              )}
              {isInvalidDateRange && <p className="news-redesign-filter-error" role="alert">{text.invalidDateRange}</p>}
              {(activeEventCategory || activeMunicipality || eventPeriod !== "all" || selectedDate) && (
                <button type="button" onClick={clearEventFilters}>{text.clear}</button>
              )}
            </div>

            <div className="news-redesign-agenda-grid">
              <div
                className="news-redesign-event-list"
                role="region"
                aria-label={text.events}
                tabIndex={activeEvent ? 0 : undefined}
                onKeyDown={handleCarouselKeyDown}
                onTouchStart={handleCarouselTouchStart}
                onTouchEnd={handleCarouselTouchEnd}
              >
                {activeEvent ? (
                  <article
                    className={[
                      "news-redesign-event-card",
                      (activeEvent.imageWidth ?? 1200) > (activeEvent.imageHeight ?? 1600) &&
                        "is-landscape",
                    ].filter(Boolean).join(" ")}
                  >
                    {activeEvent.image && (
                      <div className="news-redesign-event-poster-frame">
                        <button
                          type="button"
                          className="news-redesign-event-poster-button"
                          aria-label={text.enlargePoster}
                          onClick={() => setOpenPosterEventId(activeEvent.id)}
                        >
                          <Image
                            src={activeEvent.image}
                            alt={activeEvent.alt ?? eventPosterAlt(activeEvent)}
                            width={activeEvent.imageWidth ?? 1200}
                            height={activeEvent.imageHeight ?? 1600}
                            sizes="(max-width: 680px) 100vw, (max-width: 1200px) 50vw, 600px"
                            quality={90}
                          />
                        </button>
                      </div>
                    )}
                    <div className="news-redesign-event-copy">
                      <p className="news-redesign-event-date">
                        <CalendarDays size={16} aria-hidden="true" />
                        {formatEventDateRange(activeEvent.date, activeEvent.endDate, locale)}
                        {activeEvent.time ? ` · ${activeEvent.time}` : ""}
                      </p>
                      <h3>{activeEvent.title[language]}</h3>
                      <p className="news-redesign-event-location">
                        <MapPin size={15} aria-hidden="true" />
                        {activeEvent.municipality}
                        {activeEvent.municipality && activeEvent.venue ? " · " : ""}
                        {activeEvent.venue?.[language]}
                      </p>
                      <span className="news-redesign-event-category">
                        {newsPageEventCategories.find((category) => category.id === activeEvent.category)?.label[language] ?? activeEvent.category}
                      </span>
                      {activeEvent.shortDescription && (
                        <p className="news-redesign-event-description">
                          {activeEvent.shortDescription[language]}
                        </p>
                      )}
                      {activeEvent.image && (
                        <button
                          type="button"
                          className="news-redesign-event-enlarge"
                          onClick={() => setOpenPosterEventId(activeEvent.id)}
                        >
                          {text.enlargePoster}
                        </button>
                      )}
                    </div>
                    <div className="news-redesign-carousel-controls">
                      <button
                        type="button"
                        aria-label={text.previousEvent}
                        disabled={visibleEvents.length < 2}
                        onClick={() => showEventAt((activeEventIndex >= 0 ? activeEventIndex : 0) - 1)}
                      >
                        <ChevronLeft size={18} aria-hidden="true" />
                      </button>
                      <span aria-live="polite">
                        {Math.max(0, activeEventIndex) + 1} / {visibleEvents.length}
                      </span>
                      <button
                        type="button"
                        aria-label={text.nextEvent}
                        disabled={visibleEvents.length < 2}
                        onClick={() => showEventAt((activeEventIndex >= 0 ? activeEventIndex : 0) + 1)}
                      >
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ) : (
                  <article className="news-redesign-no-events">
                    <Clock3 size={24} aria-hidden="true" />
                    <h3>{text.noEvents}</h3>
                    <p>{text.noEventsHelp}</p>
                  </article>
                )}
              </div>

              <aside className="news-redesign-calendar">
                <h3>{text.calendar}</h3>
                <p>{text.calendarHelp}</p>
                <div className="news-redesign-calendar-heading">
                  <button type="button" onClick={() => changeMonth(-1)} aria-label={text.previousMonth}><ChevronLeft size={18} aria-hidden="true" /></button>
                  <strong>{monthNames[language][monthNumber - 1]} {year}</strong>
                  <button type="button" onClick={() => changeMonth(1)} aria-label={text.nextMonth}><ChevronRight size={18} aria-hidden="true" /></button>
                </div>
                <div className="news-redesign-calendar-grid">
                  {dayNames[language].map((day, index) => <span className="news-redesign-calendar-day" key={`${day}-${index}`}>{day}</span>)}
                  {calendarDays.map((day, index) => {
                    if (day === null) return <span aria-hidden="true" key={`empty-${index}`} />;
                    const date = `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const hasEvent = filteredEvents.some((event) => eventCoversDate(event, date));
                    return (
                      <button
                        type="button"
                        key={date}
                        className={hasEvent ? "has-event" : ""}
                        aria-pressed={calendarDate === date}
                        aria-label={`${day} ${monthNames[language][monthNumber - 1]} ${year}`}
                        onClick={() => selectCalendarDate(date)}
                      >
                        {day}{hasEvent && <span className="news-redesign-event-dot" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
                <p className="news-redesign-calendar-selection" aria-live="polite">
                  {selectedDateLabel
                    ? `${text.selectedDate}: ${selectedDateLabel}. ${eventsOnCalendarDate.length ? `${eventsOnCalendarDate.length} ${text.eventsOnDate}` : text.noEventsOnDate}`
                    : text.selectCalendarDate}
                </p>
              </aside>
            </div>
          </div>
        </section>
        {openPosterEvent?.image && (
          <div
            className="news-redesign-poster-modal"
            role="dialog"
            aria-modal="true"
            aria-label={openPosterEvent.alt ?? eventPosterAlt(openPosterEvent)}
            onClick={() => setOpenPosterEventId(null)}
          >
            <div
              className="news-redesign-poster-modal-content"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="news-redesign-poster-modal-close"
                aria-label={text.closePoster}
                onClick={() => setOpenPosterEventId(null)}
              >
                <X size={20} aria-hidden="true" />
              </button>
              <Image
                src={openPosterEvent.image}
                alt={openPosterEvent.alt ?? eventPosterAlt(openPosterEvent)}
                fill
                sizes="(max-width: 760px) 90vw, 1200px"
                quality={90}
              />
            </div>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
