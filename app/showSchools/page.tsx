"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/supabase/supabaseClient";

type School = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  image?: string;
};

const ShowSchools = () => {
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(8); 
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    getSchools();
  }, [limit]);

  async function getSchools() {
    const { data, error, count } = await supabase
      .from("schooldata")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(0, limit - 1); 

    if (error) {
      console.error("Error fetching data:", error);
      return;
    }

    setSchools(data as School[]);
    setHasMore(count ? limit < count : false);
  }

  const filteredSchools = schools.filter((s) => {
    return search
      ? s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.address.toLowerCase().includes(search.toLowerCase()) ||
          s.state.toLowerCase().includes(search.toLowerCase()) ||
          s.city.toLowerCase().includes(search.toLowerCase())
      : true;
  });

  return (
    <div className="p-4 dark:bg-neutral-900">
 
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-center flex-1">Search Schools</h1>
        <Link
          href="/addSchool"
          className=" text-blue-600 hover:underline mr-5"
        >
          Add School
        </Link>
      </div>
      <div className="flex-col flex-wrap gap-3 mb-6 text-center justify-between">
        <div className="justify-between">
          <input
            type="text"
            placeholder="Search by name, state, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-3 py-2 w-full h-12 sm:w-140"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-2">
        {filteredSchools.length > 0 ? (
          filteredSchools.map((s) => (
            <div
              key={s.id}
              className="border p-3 bg-white shadow-sm dark:bg-neutral-800 hover:shadow-lg"
            >
              <img
                src={s.image || "/placeholder.png"}
                alt={s.name}
                className="w-full h-40 object-cover rounded"
              />
              <h2 className="font-semibold text-lg mt-2">{s.name}</h2>
              <p className="text-sm">{s.address}</p>
              <p className="text-sm text-gray-500 mb-2">{s.city}</p>
              <p>{s.state}</p>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No schools found.</p>
        )}
      </div>

      {hasMore && (
        <div className="text-center mt-6">
          <button
            onClick={() => setLimit(limit + 8)}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
};

export default ShowSchools;
