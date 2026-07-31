import { signIn, signOut, auth } from "@/auth";

export async function UserAuthCard() {
  const session = await auth();

  if (!session?.user) {
    return (
      <form
        action={async () => {
          "use server";
          await signIn("google");
        }}
      >
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          Sign in with Google
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {session.user.image && (
        <img
          src={session.user.image}
          alt={session.user.name ?? "User"}
          className="h-9 w-9 rounded-full border border-gray-700"
        />
      )}
      <div className="flex flex-col">
        <span className="text-sm font-semibold">{session.user.name}</span>
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button
            type="submit"
            className="text-left text-xs text-gray-400 hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
