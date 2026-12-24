import { getServerUser } from "@/src/lib/auth/auth-server";
import { isGuest } from "@/src/lib/auth/guest";
import { getCommentsForRequest } from "@/src/lib/data/get-comments-for-request";
import { CommentForm } from "@/src/components/features/comment-form";
import { Card } from "@/src/components/ui/card";
import { EmptyState } from "@/src/components/ui/empty-state";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { Section } from "@/src/components/ui/section";
import { CldImage } from "next-cloudinary";

interface RequestCommentsProps {
  workRequestId: string;
}

export async function RequestComments({ workRequestId }: RequestCommentsProps) {
  const [result, user] = await Promise.all([
    getCommentsForRequest(workRequestId),
    getServerUser(),
  ]);

  return (
    <Section title="Comments">
      {!result.ok ? (
        <ErrorMessage message="We couldn't load the comments. Please refresh the page." />
      ) : result.data.length === 0 ? (
        <EmptyState
          title="No comments yet"
          message="Comments on this request will appear here."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {result.data.map((comment) => (
            <li key={comment.id}>
              <Card>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="font-medium wrap-anywhere">{comment.authorName}</p>
                    <p className="text-sm text-muted">
                      {comment.createdAt.toLocaleString()}
                    </p>
                  </div>
                  {comment.text && (
                    <p className="whitespace-pre-wrap wrap-break-word">{comment.text}</p>
                  )}
                  {comment.image && (
                    <a
                      href={comment.image.secureUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-fit rounded-lg"
                    >
                      <CldImage
                        src={comment.image.publicId}
                        alt="Image attached to comment"
                        width={800}
                        height={600}
                        sizes="(max-width: 768px) 100vw, 768px"
                        config={{
                          cloud: {
                            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
                          },
                        }}
                        className="h-auto max-h-96 w-auto max-w-full rounded-lg"
                      />
                    </a>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Card>
        <CommentForm
          workRequestId={workRequestId}
          canAddImage={user !== null && !isGuest(user.uid)}
        />
      </Card>
    </Section>
  );
}
