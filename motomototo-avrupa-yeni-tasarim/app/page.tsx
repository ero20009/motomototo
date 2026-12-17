"use client";
import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search, MapPin, ChevronDown, Heart, ShieldCheck, CarFront,
  Menu, ArrowRight, Gauge, CalendarDays, Fuel, Plus, Bike,
  Truck, Caravan, Tractor, Grid2X2, Globe2, Building2
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);
const h = React.createElement;
    showAuth && h(InlineAuthModal, { onClose: () => setShowAuth(false), onSuccess: setUser })
  );
}


