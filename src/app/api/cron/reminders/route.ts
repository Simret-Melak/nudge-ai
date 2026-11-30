import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const supabase = createAdminClient();

    const { data: tasks, error } = await supabase.rpc(
      "claim_due_email_reminders"
    );

    if (error) throw error;

    let sent = 0;
    let failed = 0;

    for (const task of tasks ?? []) {
      try {
        const { data, error: userError } =
          await supabase.auth.admin.getUserById(task.user_id);

        if (userError) throw userError;

        const email = data.user?.email;

        if (!email) {
          throw new Error("User email not found.");
        }

        const deadline = task.due_date
          ? new Date(task.due_date).toUTCString()
          : "Not specified";

        const subject = `Nudge Reminder: ${task.title.replace(/[\r\n]/g, " ")}`;

        const text = [
          "Hi there!",
          "",
          "Just a little nudge to remind you about your task.",
          "",
          `Task: ${task.title}`,
          `Priority: ${task.priority}`,
          `Deadline: ${deadline}`,
          "",
          "You've got this!",
          "",
          "Less remembering. More living.",
          "",
          "— Nudge",
        ].join("\n");

        await sendEmail(email, subject, text);

        const { error: updateError } = await supabase
          .from("tasks")
          .update({
            email_reminder_sent: true,
            email_reminder_sent_at: new Date().toISOString(),
            email_reminder_claimed_at: null,
          })
          .eq("id", task.id);

        if (updateError) throw updateError
        sent++;
      } catch (error) {
        failed++;
        console.error("Reminder processing failed:", task.id, error);
      }
    }

    return NextResponse.json({
      success: true,
      processed: tasks?.length ?? 0,
      sent,
      failed,
    });
  } catch (error) {
    console.error("Reminder service failed:", error);

    return NextResponse.json(
      { success: false, error: "Reminder processing failed." },
      { status: 500 }
    );
  }
}
