"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@ui/form";
import { Input } from "@ui/input";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { createGroup } from "@/actions/groups/createGroup";
import { joinGroup } from "@/actions/groups/joinGroup";
import { createHouseSchema, joinHouseSchema } from "@/schema/group";

const fields = {
  create: {
    action: (value: string) => createGroup({ title: value }),
    label: "House name",
    schema: createHouseSchema.shape.title,
    submit: "Create house",
  },
  join: {
    action: (value: string) => joinGroup({ code: value }),
    label: "Invite code",
    schema: joinHouseSchema.shape.code,
    submit: "Join house",
  },
};

export function HouseForm({ mode }: { mode: keyof typeof fields }) {
  const { action, label, schema, submit } = fields[mode];
  const router = useRouter();
  const submitting = useRef(false);
  const form = useForm({
    defaultValues: { value: "" },
    resolver: zodResolver(z.object({ value: schema })),
  });

  return (
    <Form {...form}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (submitting.current) return;
          submitting.current = true;
          void form
            .handleSubmit(async ({ value }) => {
              const result = await action(value);
              if (result?.error) toast.error(result.error);
              if (result && "uncertain" in result && result.uncertain) {
                router.refresh();
              }
            })(event)
            .catch((error: unknown) => {
              unstable_rethrow(error);
              toast.error(
                "Could not confirm the change. Check My Groups before trying again.",
              );
              router.refresh();
            })
            .finally(() => {
              submitting.current = false;
            });
        }}
      >
        <FormField
          control={form.control}
          name="value"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{label}</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="off" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button disabled={form.formState.isSubmitting} type="submit">
          {submit}
        </Button>
      </form>
    </Form>
  );
}
