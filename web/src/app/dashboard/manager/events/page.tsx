"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Loader2,
  MapPin,
  Truck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthHeaders, useSession } from "@/lib/auth-client";
import PackageStats, {
  type StatCardItem,
} from "@/components/dashboard/PackageStats";
import {
  API_BASE,
  type BookingItem,
} from "@/components/dashboard/manager/bookings/booking.constants";
import {
  EVENT_BADGE_STYLE,
  EVENT_STATUSES,
  EVENT_TABS,
  NEXT_STEP_MAP,
  type EventLifecycleStatus,
} from "@/components/dashboard/manager/events/event.constants";

function isEventStatus(status: string): status is EventLifecycleStatus {
  return EVENT_STATUSES.includes(status as EventLifecycleStatus);
}

export default function ManagerConfirmedEventsPage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const managerId = session?.user?.id ?? "";

  const [events, setEvents] = useState<BookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | EventLifecycleStatus>(
    "ALL",
  );
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const reloadEvents = useCallback(async () => {
    if (!managerId) return;
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `${API_BASE}/bookings/manager/${managerId}?status=ALL`,
        { headers: { ...authHeaders }, cache: "no-store" },
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load confirmed events.");
      }
      const list: BookingItem[] = Array.isArray(json?.data) ? json.data : [];
      setEvents(list.filter((item) => isEventStatus(item.status)));
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to load confirmed events.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [managerId]);

  useEffect(() => {
    if (isSessionPending || !managerId) return;

    let active = true;

    const loadInitial = async () => {
      try {
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_BASE}/bookings/manager/${managerId}?status=ALL`,
          { headers: { ...authHeaders }, cache: "no-store" },
        );

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.message || "Failed to load confirmed events.");
        }
        const list: BookingItem[] = Array.isArray(json?.data) ? json.data : [];
        if (active) {
          setEvents(list.filter((item) => isEventStatus(item.status)));
        }
      } catch (err) {
        if (active) {
          setNotice({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load confirmed events.",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      active = false;
    };
  }, [managerId, isSessionPending]);

  const filteredEvents = useMemo(() => {
    if (activeTab === "ALL") return events;
    return events.filter((item) => item.status === activeTab);
  }, [events, activeTab]);

  const eventStats: StatCardItem[] = useMemo(
    () => [
      {
        title: "Confirmed",
        value: events.filter((e) => e.status === "CONFIRMED").length,
        description: "Scheduled and ready to prep",
        icon: CalendarCheck2,
        iconBg: "bg-[#F5EBDD]",
        iconColor: "text-[#A66B37]",
      },
      {
        title: "Preparation",
        value: events.filter((e) => e.status === "PREPARATION").length,
        description: "Kitchen and setup underway",
        icon: ChefHat,
        iconBg: "bg-[#FDF0DD]",
        iconColor: "text-[#B77945]",
      },
      {
        title: "In Progress",
        value: events.filter((e) => e.status === "IN_PROGRESS").length,
        description: "Currently serving guests",
        icon: Truck,
        iconBg: "bg-sky-50",
        iconColor: "text-sky-700",
      },
      {
        title: "Completed",
        value: events.filter((e) => e.status === "COMPLETED").length,
        description: "Finished catering events",
        icon: CheckCircle2,
        iconBg: "bg-[#E8F0E5]",
        iconColor: "text-[#557A48]",
      },
    ],
    [events],
  );

  const handleAdvanceStatus = async (
    bookingId: string,
    nextStatus: EventLifecycleStatus,
  ) => {
    setUpdatingId(bookingId);
    setNotice(null);

    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const json = await res.json();

      if (!res.ok) {
        setNotice({
          type: "error",
          text: json?.message || "Could not update event status.",
        });
        return;
      }

      setNotice({
        type: "success",
        text: `Event status updated to ${nextStatus.replace("_", " ")}.`,
      });
      await reloadEvents();
    } catch {
      setNotice({
        type: "error",
        text: "Network error while updating event status.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
          Confirmed Events
        </h1>
        <p className="mt-1 text-sm text-[#6F655B]">
          Track accepted catering events from preparation through completion.
          Customers pay online once an event is marked Completed.
        </p>
      </div>

      <PackageStats items={eventStats} ariaLabel="Event statistics" />

      {notice && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Stage Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {EVENT_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.value
                ? "border-[#302821] bg-[#302821] text-white"
                : "border-[#E9DFD1] bg-[#FFFCF7] text-[#6F655B] hover:bg-[#EFE8DB]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isSessionPending || isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-[#E9DFD1] bg-[#EFE8DB]/60"
            />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
          <CalendarCheck2 className="mx-auto h-9 w-9 text-[#B77945]" />
          <p className="mt-3 font-serif text-lg font-semibold text-[#302821]">
            No events in this stage
          </p>
          <p className="mt-1 text-sm text-[#6F655B]">
            Accepted requests from Booking Requests appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((event) => {
            const status = event.status as EventLifecycleStatus;
            const nextStep = NEXT_STEP_MAP[status];
            const busy = updatingId === event._id;

            return (
              <article
                key={event._id}
                className="flex flex-col gap-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg font-bold text-[#302821]">
                      {event.packageName}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${EVENT_BADGE_STYLE[status]}`}
                    >
                      {status.replace("_", " ")}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        event.paymentStatus === "PAID"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-[#EFE8DB] text-[#6F655B]"
                      }`}
                    >
                      {event.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
                    </span>
                  </div>

                  <p className="text-sm text-[#302821]">
                    <span className="font-semibold">{event.customerName}</span>{" "}
                    <span className="text-[#6F655B]">
                      ({event.customerPhone})
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6F655B]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#B77945]" />
                      {new Date(event.eventDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#B77945]" />
                      {event.eventLocation}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#B77945]" />
                      {event.guestCount} guests
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 border-t border-[#EFE8DB] pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="lg:text-right">
                    <p className="text-[11px] uppercase tracking-wider text-[#81776D]">
                      Total Amount
                    </p>
                    <p className="font-serif text-xl font-bold text-[#8F5A2C]">
                      ৳{event.totalAmount.toLocaleString("en-US")}
                    </p>
                  </div>

                  {nextStep && (
                    <Button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handleAdvanceStatus(event._id, nextStep.status)
                      }
                      className="bg-[#B77945] text-white hover:bg-[#98663A]"
                    >
                      {busy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      {nextStep.label}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
