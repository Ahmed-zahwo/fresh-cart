import { redirect } from "next/navigation";

type AllOrdersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AllOrdersPage({
  searchParams,
}: AllOrdersPageProps) {
  const parameters = await searchParams;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(parameters)) {
    if (Array.isArray(value)) {
      for (const item of value) query.append(key, item);
    } else if (value !== undefined) {
      query.set(key, value);
    }
  }

  const destination = query.size > 0 ? `/orders?${query.toString()}` : "/orders";
  redirect(destination);
}
