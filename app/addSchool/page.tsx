"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { City, State } from "country-state-city";
import { useState } from "react";
import { supabase } from "@/supabase/supabaseClient";
import Link from "next/link";

type IFormInput = {
  name: string;
  address: string;
  city: string;
  state: string;
  contact: number;
  image: FileList;
  email_id: string;
};

export default function AddSchoolForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<IFormInput>();

  const [selectedState, setSelectedState] = useState<string>("");
  const onSubmit: SubmitHandler<IFormInput> = async (data) => {
    try {
      const file = data.image[0]; 
      if (!file) {
        alert("Please select an image");
        return;
      }

      const fileName = `${Date.now()}-${file.name}`;

      const { data: imageData, error: uploadError } = await supabase.storage
        .from("schoolImages")
        .upload(fileName, file);

      if (uploadError) {
        console.error("Upload error:", uploadError);
        alert("Failed to upload image");
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("schoolImages")
        .getPublicUrl(fileName);

      const imageUrl = publicUrlData.publicUrl;

      const { error: insertError } = await supabase
        .from("schooldata")
        .insert([
          {
            name: data.name,
            address: data.address,
            city: data.city,
            state: State.getStateByCodeAndCountry(data.state, "IN")?.name || data.state,
            contact: data.contact,
            email_id: data.email_id,
            image: imageUrl, 
          },
        ]);

      if (insertError) {
        console.error("Insert error:", insertError);
        alert("Failed to save school data");
        return;
      }

      alert("School added successfully");
      reset();
      setSelectedState("");
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="max-h-screen h-full flex justify-center p-4 dark:bg-neutral-900">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-lg space-y-4 mt-2"
      >
        <div className="flex justify-between mb-7">
        <h1 className="text-2xl font-bold text-center flex-1">Add School Details</h1>
        <Link
          href="/showSchools"
          className=" text-blue-600 hover:underline text-right items-end"
        >
          Search Schools
        </Link>
      </div>

        <div className="flex flex-col">
          <label htmlFor="name">School Name</label>
          <input
            {...register("name", { required: "School name is required", maxLength: 50 })}
            className="border   p-2"
          />
          {errors.name && <p className="text-red-500">{errors.name.message}</p>}
        </div>


        <div className="flex flex-col">
          <label htmlFor="address">Address</label>
          <textarea
            {...register("address", { required: "Address is required", maxLength: 200 })}
            className="border   p-2"
          />
          {errors.address && (
            <p className="text-red-500">{errors.address.message}</p>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="state">State</label>
          <select
            {...register("state", { required: "Please select a state" })}
            onChange={(e) => setSelectedState(e.target.value)}
            className="border  p-2"
            defaultValue=""
          >
            <option value="" disabled>
              Select State
            </option>
            {State.getStatesOfCountry("IN").map(({ name, isoCode }) => (
              <option key={isoCode} value={isoCode} className="dark:bg-neutral-800">
                {name}
              </option>
            ))}
          </select>
          {errors.state && <p className="text-red-500">{errors.state.message}</p>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="city">City</label>
          <select
            {...register("city", { required: "Please select a city" })}
            className="border p-2"
            defaultValue=""
            disabled={!selectedState}
          >
            <option value="" disabled className="dark:bg-neutral-800" popover="">
              {selectedState ? "Select City" : "Select a state first"}
            </option>
            {(City.getCitiesOfState("IN", selectedState) ?? []).map(
              ({ name, stateCode }) => (
                <option key={`${name}-${stateCode}`} value={name} className="dark:bg-neutral-800">
                  {name}
                </option>
              )
            )}
          </select>
          {errors.city && <p className="text-red-500">{errors.city.message}</p>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="contact">Contact Number</label>
          <input
            type="tel"
            {...register("contact", {
              required: "Contact number is required",
              minLength: { value: 10, message: "Must be 10 digits" },
              maxLength: { value: 10, message: "Must be 10 digits" },
            })}
            className="border  p-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {errors.contact && (
            <p className="text-red-500">{errors.contact.message}</p>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="email_id">Email</label>
          <input
            type="email"
            {...register("email_id", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+$/i, message: "Invalid email format" },
            })}
            className="border  p-2"
          />
          {errors.email_id && (
            <p className="text-red-500">{errors.email_id.message}</p>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="image">Image</label>
          <input
            type="file"
            accept="image/*"
            {...register("image", { required: "Image is required" })}
            className="border  p-2"
          />
          {errors.image && (
            <p className="text-red-500">{errors.image.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2  hover:bg-blue-700 transition"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
