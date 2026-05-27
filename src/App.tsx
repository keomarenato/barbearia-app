import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Clock,
  Scissors,
  UserRound,
  CheckCircle2,
  Trash2,
  Phone,
  Search,
  Star,
  MapPin,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

type Service = {
  id: number;
  name: string;
  duration: number;
  price: number;
  description: string;
};

type Barber = {
  id: number;
  name: string;
  specialty: string;
  rating: number;
  avatar: string;
};

type Appointment = {
  id: string;
  service: Service;
  barber: Barber;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  createdAt: string;
};

type DayOption = {
  value: string;
  dayNumber: string;
  weekDay: string;
  month: string;
};

type SummaryItemProps = {
  icon: ReactNode;
  label: string;
  value?: string;
};

const services: Service[] = [
  {
    id: 1,
    name: "Corte Masculino",
    duration: 40,
    price: 35,
    description: "Corte moderno, degradê, social ou personalizado.",
  },
  {
    id: 2,
    name: "Barba Completa",
    duration: 30,
    price: 25,
    description: "Modelagem, toalha quente e finalização.",
  },
  {
    id: 3,
    name: "Corte + Barba",
    duration: 60,
    price: 55,
    description: "Pacote completo para sair no estilo.",
  },
  {
    id: 4,
    name: "Sobrancelha",
    duration: 15,
    price: 15,
    description: "Limpeza e alinhamento das sobrancelhas.",
  },
];

const barbers: Barber[] = [
  {
    id: 1,
    name: "Lucas Andrade",
    specialty: "Degradê e Navalhado",
    rating: 4.9,
    avatar: "LA",
  },
  {
    id: 2,
    name: "Mateus Silva",
    specialty: "Barba e Corte Social",
    rating: 4.8,
    avatar: "MS",
  },
  {
    id: 3,
    name: "Rafael Costa",
    specialty: "Corte Moderno",
    rating: 4.7,
    avatar: "RC",
  },
];

const timeSlots: string[] = [
  "08:00",
  "08:40",
  "09:20",
  "10:00",
  "10:40",
  "11:20",
  "13:00",
  "13:40",
  "14:20",
  "15:00",
  "15:40",
  "16:20",
  "17:00",
  "17:40",
  "18:20",
];

const steps: string[] = [
  "Serviço",
  "Barbeiro",
  "Data",
  "Horário",
  "Cliente",
  "Confirmar",
];

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(dateString: string): string {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getNextDays(amount = 7): DayOption[] {
  const days: DayOption[] = [];
  const today = new Date();

  for (let index = 0; index < amount; index++) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    days.push({
      value: toDateInputValue(date),
      dayNumber: date.getDate().toString().padStart(2, "0"),
      weekDay: date.toLocaleDateString("pt-BR", { weekday: "short" }),
      month: date.toLocaleDateString("pt-BR", { month: "short" }),
    });
  }

  return days;
}

function classNames(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function BarbeariaAgendamentoApp() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  const nextDays = useMemo<DayOption[]>(() => getNextDays(8), []);

  useEffect(() => {
    const savedAppointments = localStorage.getItem("barbearia_agendamentos");

    if (!savedAppointments) return;

    try {
      const parsedAppointments = JSON.parse(savedAppointments) as Appointment[];
      setAppointments(parsedAppointments);
    } catch {
      localStorage.removeItem("barbearia_agendamentos");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("barbearia_agendamentos", JSON.stringify(appointments));
  }, [appointments]);

  const filteredAppointments = appointments.filter((appointment) => {
    const term = searchTerm.toLowerCase().trim();

    if (!term) return true;

    return (
      appointment.clientName.toLowerCase().includes(term) ||
      appointment.service.name.toLowerCase().includes(term) ||
      appointment.barber.name.toLowerCase().includes(term)
    );
  });

  const unavailableTimes = appointments
    .filter(
      (appointment) =>
        appointment.date === selectedDate && appointment.barber.id === selectedBarber?.id
    )
    .map((appointment) => appointment.time);

  const canGoNext = useMemo<boolean>(() => {
    if (currentStep === 0) return Boolean(selectedService);
    if (currentStep === 1) return Boolean(selectedBarber);
    if (currentStep === 2) return Boolean(selectedDate);
    if (currentStep === 3) return Boolean(selectedTime);
    if (currentStep === 4) {
      return Boolean(clientName.trim()) && Boolean(clientPhone.trim());
    }

    return true;
  }, [
    currentStep,
    selectedService,
    selectedBarber,
    selectedDate,
    selectedTime,
    clientName,
    clientPhone,
  ]);

  function handleNext(): void {
    if (!canGoNext) return;
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  function handleBack(): void {
    setCurrentStep((step) => Math.max(step - 1, 0));
  }

  function resetForm(): void {
    setCurrentStep(0);
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedDate("");
    setSelectedTime("");
    setClientName("");
    setClientPhone("");
  }

  function confirmAppointment(): void {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) return;

    const newAppointment: Appointment = {
      id: createId(),
      service: selectedService,
      barber: selectedBarber,
      date: selectedDate,
      time: selectedTime,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      createdAt: new Date().toISOString(),
    };

    setAppointments((oldAppointments) => [newAppointment, ...oldAppointments]);
    setShowSuccess(true);

    window.setTimeout(() => {
      setShowSuccess(false);
      resetForm();
    }, 1600);
  }

  function deleteAppointment(id: string): void {
    setAppointments((oldAppointments) =>
      oldAppointments.filter((appointment) => appointment.id !== id)
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-sm font-medium text-amber-300">
              <Scissors size={16} />
              Barbearia Premium
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
              Agendamento de Barbearia
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 md:text-base">
              Sistema estático em React + TypeScript para simular agendamento de
              horários, escolha de serviço, barbeiro, data e confirmação do cliente.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-amber-400 p-3 text-zinc-950">
                <MapPin size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold">Barbearia Style</p>
                <p className="text-sm text-zinc-400">Rua Central, 120 - Centro</p>
                <p className="mt-1 text-sm text-zinc-400">Seg a Sáb · 08:00 às 19:00</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl md:p-6">
          <div className="mb-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold md:text-2xl">Novo agendamento</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Preencha o fluxo abaixo para reservar um horário.
                </p>
              </div>

              <div className="hidden rounded-2xl bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 md:block">
                Passo {currentStep + 1}/{steps.length}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
              {steps.map((step, index) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setCurrentStep(index)}
                  className={classNames(
                    "rounded-2xl border px-3 py-3 text-xs font-semibold transition",
                    index === currentStep
                      ? "border-amber-400 bg-amber-400 text-zinc-950"
                      : index < currentStep
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : "border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10"
                  )}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[420px]">
            <AnimatePresence mode="wait">
              {currentStep === 0 && (
                <motion.div
                  key="service"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="grid gap-4 md:grid-cols-2"
                >
                  {services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className={classNames(
                        "rounded-3xl border p-5 text-left transition hover:-translate-y-1 hover:bg-white/10",
                        selectedService?.id === service.id
                          ? "border-amber-400 bg-amber-400/10 shadow-lg shadow-amber-400/10"
                          : "border-white/10 bg-white/5"
                      )}
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="rounded-2xl bg-white/10 p-3 text-amber-300">
                          <Scissors size={22} />
                        </div>
                        <span className="rounded-full bg-amber-400 px-3 py-1 text-sm font-bold text-zinc-950">
                          {formatCurrency(service.price)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold">{service.name}</h3>
                      <p className="mt-2 text-sm leading-6 text-zinc-400">
                        {service.description}
                      </p>

                      <div className="mt-4 flex items-center gap-2 text-sm text-zinc-300">
                        <Clock size={16} />
                        {service.duration} minutos
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}

              {currentStep === 1 && (
                <motion.div
                  key="barber"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="grid gap-4"
                >
                  {barbers.map((barber) => (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => setSelectedBarber(barber)}
                      className={classNames(
                        "flex items-center gap-4 rounded-3xl border p-5 text-left transition hover:bg-white/10",
                        selectedBarber?.id === barber.id
                          ? "border-amber-400 bg-amber-400/10"
                          : "border-white/10 bg-white/5"
                      )}
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 text-lg font-black text-zinc-950">
                        {barber.avatar}
                      </div>

                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{barber.name}</h3>
                        <p className="mt-1 text-sm text-zinc-400">{barber.specialty}</p>
                        <div className="mt-2 flex items-center gap-1 text-sm text-amber-300">
                          <Star size={16} fill="currentColor" />
                          {barber.rating}
                        </div>
                      </div>

                      <ChevronRight className="text-zinc-500" />
                    </button>
                  ))}
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="date"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <div className="mb-5 rounded-3xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-amber-400 p-3 text-zinc-950">
                        <CalendarDays size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold">Escolha uma data</h3>
                        <p className="text-sm text-zinc-400">
                          Mostrando os próximos dias disponíveis.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {nextDays.map((day) => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => {
                          setSelectedDate(day.value);
                          setSelectedTime("");
                        }}
                        className={classNames(
                          "rounded-3xl border p-5 text-center transition hover:bg-white/10",
                          selectedDate === day.value
                            ? "border-amber-400 bg-amber-400 text-zinc-950"
                            : "border-white/10 bg-white/5"
                        )}
                      >
                        <p className="text-sm font-semibold capitalize opacity-80">{day.weekDay}</p>
                        <p className="mt-2 text-3xl font-black">{day.dayNumber}</p>
                        <p className="mt-1 text-sm font-semibold capitalize opacity-80">{day.month}</p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="time"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <div className="mb-5 rounded-3xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-bold">Horários disponíveis</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      {selectedDate ? formatDate(selectedDate) : "Selecione uma data primeiro"}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
                    {timeSlots.map((time) => {
                      const unavailable = unavailableTimes.includes(time);

                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={unavailable}
                          onClick={() => setSelectedTime(time)}
                          className={classNames(
                            "rounded-2xl border px-4 py-4 text-sm font-bold transition",
                            unavailable
                              ? "cursor-not-allowed border-red-400/20 bg-red-400/10 text-red-300 line-through opacity-60"
                              : selectedTime === time
                                ? "border-amber-400 bg-amber-400 text-zinc-950"
                                : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                          )}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="client"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-4"
                >
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-bold">Dados do cliente</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Informe nome e telefone para concluir o agendamento.
                    </p>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-zinc-300">Nome</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-amber-400">
                      <UserRound size={20} className="text-zinc-400" />
                      <input
                        value={clientName}
                        onChange={(event) => setClientName(event.target.value)}
                        placeholder="Ex: João Pedro"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-zinc-300">Telefone</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-amber-400">
                      <Phone size={20} className="text-zinc-400" />
                      <input
                        value={clientPhone}
                        onChange={(event) => setClientPhone(event.target.value)}
                        placeholder="Ex: (16) 99999-9999"
                        className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"
                      />
                    </div>
                  </label>
                </motion.div>
              )}

              {currentStep === 5 && (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-4"
                >
                  <div className="rounded-3xl border border-amber-400/30 bg-amber-400/10 p-5">
                    <h3 className="text-xl font-bold text-amber-300">Revise o agendamento</h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      Confira os dados antes de confirmar.
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <SummaryItem icon={<Scissors size={20} />} label="Serviço" value={selectedService?.name} />
                    <SummaryItem icon={<UserRound size={20} />} label="Barbeiro" value={selectedBarber?.name} />
                    <SummaryItem icon={<CalendarDays size={20} />} label="Data" value={formatDate(selectedDate)} />
                    <SummaryItem icon={<Clock size={20} />} label="Horário" value={selectedTime} />
                    <SummaryItem icon={<UserRound size={20} />} label="Cliente" value={clientName} />
                    <SummaryItem icon={<Phone size={20} />} label="Telefone" value={clientPhone} />
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <p className="text-sm text-zinc-400">Total</p>
                    <p className="mt-1 text-3xl font-black text-amber-300">
                      {selectedService ? formatCurrency(selectedService.price) : "R$ 0,00"}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={18} />
              Voltar
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canGoNext}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-sm font-black text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Próximo
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                onClick={confirmAppointment}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-black text-zinc-950 transition hover:bg-emerald-300"
              >
                <CheckCircle2 size={18} />
                Confirmar agendamento
              </button>
            )}
          </div>
        </section>

        <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold md:text-2xl">Agenda</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Agendamentos salvos localmente.
              </p>
            </div>
            <span className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold">
              {appointments.length}
            </span>
          </div>

          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-amber-400">
            <Search size={18} className="text-zinc-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar por cliente, serviço ou barbeiro"
              className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"
            />
          </div>

          <div className="space-y-3">
            {filteredAppointments.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center">
                <CalendarDays className="mx-auto text-zinc-600" size={42} />
                <h3 className="mt-4 font-bold">Nenhum agendamento</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Quando você confirmar um horário, ele aparecerá aqui.
                </p>
              </div>
            ) : (
              filteredAppointments.map((appointment) => (
                <motion.div
                  key={appointment.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-3xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{appointment.clientName}</h3>
                      <p className="mt-1 text-sm text-zinc-400">{appointment.service.name}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteAppointment(appointment.id)}
                      className="rounded-xl bg-red-400/10 p-2 text-red-300 transition hover:bg-red-400/20"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-2 text-sm text-zinc-300">
                    <div className="flex items-center gap-2">
                      <UserRound size={15} className="text-amber-300" />
                      {appointment.barber.name}
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays size={15} className="text-amber-300" />
                      {formatDate(appointment.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={15} className="text-amber-300" />
                      {appointment.time} · {appointment.service.duration} min
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={15} className="text-amber-300" />
                      {appointment.clientPhone}
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-zinc-950/60 px-4 py-3 text-right font-black text-amber-300">
                    {formatCurrency(appointment.service.price)}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </aside>
      </main>

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-3xl border border-emerald-400/30 bg-emerald-400 p-5 text-zinc-950 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 size={28} />
              <div>
                <h3 className="font-black">Agendamento confirmado!</h3>
                <p className="text-sm font-medium opacity-80">
                  O horário foi salvo na agenda local.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryItem({ icon, label, value }: SummaryItemProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <div className="mb-3 flex items-center gap-2 text-amber-300">
        {icon}
        <p className="text-sm font-semibold">{label}</p>
      </div>
      <p className="font-bold capitalize text-white">{value || "-"}</p>
    </div>
  );
}
