import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";

const MyComments = () => {
  const { data, setData, fetchData } = useContext(AppContext);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({
    type: "",
    commentId: null,
    parentId: null,
  });

  const [editing, setEditing] = useState({
    type: "",
    id: null,
    parentId: null,
  });
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const savedData = localStorage.getItem("commentsData");
    if (savedData) {
      setData(JSON.parse(savedData));
    } else {
      fetchData(); 
    }
  }, []);

  
  useEffect(() => {
    if (data?.comments) {
      localStorage.setItem("commentsData", JSON.stringify(data));
    }
  }, [data]);

  const confirmDeleteComment = (commentId) => {
    setDeleteTarget({ type: "comment", commentId, parentId: null });
    setShowModal(true);
  };

  const confirmDeleteReply = (parentId, replyId) => {
    setDeleteTarget({ type: "reply", commentId: replyId, parentId });
    setShowModal(true);
  };

  const handleConfirmDelete = () => {
    const { type, commentId, parentId } = deleteTarget;

    if (type === "comment") {
      const updatedComments = data.comments.filter((c) => c.id !== commentId);
      setData({ ...data, comments: updatedComments });
    } else if (type === "reply") {
      const updatedComments = data.comments.map((c) => {
        if (c.id === parentId) {
          return {
            ...c,
            replies: c.replies.filter((r) => r.id !== commentId),
          };
        }
        return c;
      });
      setData({ ...data, comments: updatedComments });
    }

    setShowModal(false);
    setDeleteTarget({ type: "", commentId: null, parentId: null });
  };

  const handleReplyClick = (id) => {
    setReplyingTo(replyingTo === id ? null : id);
  };

  const handleEditClick = (type, id, parentId, currentContent) => {
    setEditing({ type, id, parentId });
    setEditText(currentContent);
  };

  const handleReplySubmit = (parentId) => {
    if (!replyText.trim()) return;

    const newReply = {
      id: Date.now(),
      content: replyText,
      createdAt: "Just now",
      score: 0,
      replyingTo: parentId,
      user: {
        image: { png: data.currentUser.image.png },
        username: data.currentUser.username,
      },
    };

    
    const updatedComments = data.comments.map((comment) => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), newReply],
        };
      }
      return comment;
    });

    setData({ ...data, comments: updatedComments });
    setReplyText("");
    setReplyingTo(null);
  };

  const handleSaveEdit = () => {
    const { type, id, parentId } = editing;

    let updatedComments = [];

    if (type === "comment") {
      updatedComments = data.comments.map((comment) =>
        comment.id === id ? { ...comment, content: editText } : comment
      );
    } else if (type === "reply") {
      updatedComments = data.comments.map((comment) => {
        if (comment.id === parentId) {
          return {
            ...comment,
            replies: comment.replies.map((reply) =>
              reply.id === id ? { ...reply, content: editText } : reply
            ),
          };
        }
        return comment;
      });
    }

    setData({ ...data, comments: updatedComments });
    setEditing({ type: "", id: null, parentId: null });
    setEditText("");
  };

  const handleVote = (type, commentId, parentId = null) => {
    const updatedComments = data.comments.map((comment) => {
      
      if (comment.id === commentId && !parentId) {
        const newScore =
          type === "up" ? comment.score + 1 : Math.max(comment.score - 1, 0);
        return { ...comment, score: newScore };
      }

      
      if (comment.id === parentId) {
        const updatedReplies = comment.replies.map((reply) => {
          if (reply.id === commentId) {
            const newScore =
              type === "up" ? reply.score + 1 : Math.max(reply.score - 1, 0);
            return { ...reply, score: newScore };
          }
          return reply;
        });
        return { ...comment, replies: updatedReplies };
      }

      return comment;
    });

    setData({ ...data, comments: updatedComments });
  };

  return (
    <main className="w-[90%] lg:w-[50%] mx-auto my-5 flex flex-col gap-5">
      {data.comments?.map((item) => (
        <div
          key={item.id}
          className="bg-white relative flex flex-col gap-5 p-4 shadow-[0_0_15px_rgba(0,0,0,0.2)] rounded-lg"
        >
          <section>
            <section className="flex items-center gap-3 my-3">
              <div className="w-[8%]">
                <img
                  className=""
                  src={item.user.image.png}
                  alt={item.user.username}
                />
              </div>
              <p className="font-medium text-grey800">{item.user.username}</p>
              <p className="text-grey500">{item.createdAt}</p>
            </section>
            <section>
              {editing.type === "comment" && editing.id === item.id ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    onClick={handleSaveEdit}
                    className="self-end bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 cursor-pointer"
                  >
                    Update
                  </button>
                </div>
              ) : (
                <p className="text-gray-600">{item.content}</p>
              )}
            </section>
          </section>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 bg-grey50 w-[30%] justify-center">
              <svg
                onClick={() => handleVote("up", item.id)}
                className="text-purple200 cursor-pointer"
                width="11"
                height="11"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.33 10.896c.137 0 .255-.05.354-.149.1-.1.149-.217.149-.354V7.004h3.315c.136 0 .254-.05.354-.149.099-.1.148-.217.148-.354V5.272a.483.483 0 0 0-.148-.354.483.483 0 0 0-.354-.149H6.833V1.4a.483.483 0 0 0-.149-.354.483.483 0 0 0-.354-.149H4.915a.483.483 0 0 0-.354.149c-.1.1-.149.217-.149.354v3.37H1.08a.483.483 0 0 0-.354.15c-.1.099-.149.217-.149.353v1.23c0 .136.05.254.149.353.1.1.217.149.354.149h3.333v3.39c0 .136.05.254.15.353.098.1.216.149.353.149H6.33Z"
                  fill="currentColor"
                />
              </svg>
              <p className="text-purple600 font-medium">{item.score}</p>
              <svg
                onClick={() => handleVote("down", item.id)}
                className="text-purple200 cursor-pointer"
                width="11"
                height="3"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9.256 2.66c.204 0 .38-.056.53-.167.148-.11.222-.243.222-.396V.722c0-.152-.074-.284-.223-.395a.859.859 0 0 0-.53-.167H.76a.859.859 0 0 0-.53.167C.083.437.009.57.009.722v1.375c0 .153.074.285.223.396a.859.859 0 0 0 .53.167h8.495Z"
                  fill="currentColor"
                />
              </svg>
            </div>
            {item.user.username === data.currentUser.username ? (
              <div className="flex items-center gap-5">
                <button
                  onClick={() => confirmDeleteComment(item.id)}
                  className="flex items-center gap-1 cursor-pointer"
                >
                  <svg
                    width="12"
                    height="14"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1.167 12.448c0 .854.7 1.552 1.555 1.552h6.222c.856 0 1.556-.698 1.556-1.552V3.5H1.167v8.948Zm10.5-11.281H8.75L7.773 0h-3.88l-.976 1.167H0v1.166h11.667V1.167Z"
                      fill="#ED6368"
                    />
                  </svg>
                  <span className="text-pink400 font-medium">Delete</span>
                </button>
                <button
                  onClick={() =>
                    handleEditClick("comment", item.id, null, item.content)
                  }
                  className="flex items-center gap-1 text-purple600 font-medium cursor-pointer"
                >
                  <svg
                    width="14"
                    height="14"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M13.479 2.872 11.08.474a1.75 1.75 0 0 0-2.327-.06L.879 8.287a1.75 1.75 0 0 0-.5 1.06l-.375 3.648a.875.875 0 0 0 .875.954h.078l3.65-.333c.399-.04.773-.216 1.058-.499l7.875-7.875a1.68 1.68 0 0 0-.061-2.371Zm-2.975 2.923L8.159 3.449 9.865 1.7l2.389 2.39-1.75 1.706Z"
                      fill="#5357B6"
                    />
                  </svg>
                  <span>Edit</span>
                </button>
              </div>
            ) : (
              <div>
                <p
                  onClick={() => handleReplyClick(item.id)}
                  className="right-5 flex items-center gap-2 text-purple600 hover:text-purple600/50 cursor-pointer"
                >
                  <svg
                    width="14"
                    height="13"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M.227 4.316 5.04.16a.657.657 0 0 1 1.085.497v2.189c4.392.05 7.875.93 7.875 5.093 0 1.68-1.082 3.344-2.279 4.214-.373.272-.905-.07-.767-.51 1.24-3.964-.588-5.017-4.829-5.078v2.404c0 .566-.664.86-1.085.496L.227 5.31a.657.657 0 0 1 0-.993Z"
                      fill="currentColor"
                    />
                  </svg>

                  <span className="font-medium">Reply</span>
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5 my-3 border-l-2 pl-3 border-l-grey100">
            {item.replies?.map((reply) => (
              <div
                key={reply.id}
                className="bg-white relative flex flex-col gap-5 p-4 shadow-[0_0_5px_rgba(0,0,0,0.2)] rounded-lg"
              >
                <section>
                  <section className="flex items-center gap-3 my-3">
                    <div className="w-[8%]">
                      <img
                        className=""
                        src={reply.user.image.png}
                        alt={reply.user.username}
                      />
                    </div>
                    <p className="font-medium text-grey800">
                      {reply.user.username}
                    </p>
                    <p className="text-grey500">{reply.createdAt}</p>
                  </section>
                  <section>
                    {editing.type === "reply" &&
                    editing.id === reply.id &&
                    editing.parentId === item.id ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                          onClick={handleSaveEdit}
                          className="self-end bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                        >
                          Update
                        </button>
                      </div>
                    ) : (
                      <p className="text-gray-600">{reply.content}</p>
                    )}
                  </section>
                </section>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3 bg-grey50 w-[30%] justify-center">
                    <svg
                      onClick={() => handleVote("up", reply.id, item.id)}
                      className="text-purple200 cursor-pointer"
                      width="11"
                      height="11"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.33 10.896c.137 0 .255-.05.354-.149.1-.1.149-.217.149-.354V7.004h3.315c.136 0 .254-.05.354-.149.099-.1.148-.217.148-.354V5.272a.483.483 0 0 0-.148-.354.483.483 0 0 0-.354-.149H6.833V1.4a.483.483 0 0 0-.149-.354.483.483 0 0 0-.354-.149H4.915a.483.483 0 0 0-.354.149c-.1.1-.149.217-.149.354v3.37H1.08a.483.483 0 0 0-.354.15c-.1.099-.149.217-.149.353v1.23c0 .136.05.254.149.353.1.1.217.149.354.149h3.333v3.39c0 .136.05.254.15.353.098.1.216.149.353.149H6.33Z"
                        fill="currentColor"
                      />
                    </svg>
                    <p className="text-purple600 font-medium">{reply.score}</p>
                    <svg
                      onClick={() => handleVote("down", reply.id, item.id)}
                      className="text-purple200 cursor-pointer"
                      width="11"
                      height="3"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.256 2.66c.204 0 .38-.056.53-.167.148-.11.222-.243.222-.396V.722c0-.152-.074-.284-.223-.395a.859.859 0 0 0-.53-.167H.76a.859.859 0 0 0-.53.167C.083.437.009.57.009.722v1.375c0 .153.074.285.223.396a.859.859 0 0 0 .53.167h8.495Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>

                  {reply.user.username === data.currentUser.username ? (
                    <div className="flex items-center gap-5">
                      <button
                        onClick={() => confirmDeleteReply(item.id, reply.id)}
                        className="flex items-center gap-1 cursor-pointer"
                      >
                        <svg
                          width="12"
                          height="14"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M1.167 12.448c0 .854.7 1.552 1.555 1.552h6.222c.856 0 1.556-.698 1.556-1.552V3.5H1.167v8.948Zm10.5-11.281H8.75L7.773 0h-3.88l-.976 1.167H0v1.166h11.667V1.167Z"
                            fill="#ED6368"
                          />
                        </svg>
                        <span className="text-pink400 hover:text-pink400/50 font-medium">Delete</span>
                      </button>
                      <button
                        onClick={() =>
                          handleEditClick(
                            "reply",
                            reply.id,
                            item.id,
                            reply.content
                          )
                        }
                        className="flex items-center gap-1 text-purple600 hover:text-purple600/50 font-medium cursor-pointer"
                      >
                        <svg
                          width="14"
                          height="14"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M13.479 2.872 11.08.474a1.75 1.75 0 0 0-2.327-.06L.879 8.287a1.75 1.75 0 0 0-.5 1.06l-.375 3.648a.875.875 0 0 0 .875.954h.078l3.65-.333c.399-.04.773-.216 1.058-.499l7.875-7.875a1.68 1.68 0 0 0-.061-2.371Zm-2.975 2.923L8.159 3.449 9.865 1.7l2.389 2.39-1.75 1.706Z"
                            fill="#5357B6"
                          />
                        </svg>
                        <span>Edit</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className=" flex items-center gap-2 text-purple600 hover:text-purple600/50 cursor-pointer">
                        <svg
                          width="14"
                          height="13"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M.227 4.316 5.04.16a.657.657 0 0 1 1.085.497v2.189c4.392.05 7.875.93 7.875 5.093 0 1.68-1.082 3.344-2.279 4.214-.373.272-.905-.07-.767-.51 1.24-3.964-.588-5.017-4.829-5.078v2.404c0 .566-.664.86-1.085.496L.227 5.31a.657.657 0 0 1 0-.993Z"
                            fill="currentColor"
                          />
                        </svg>
                        <span className="font-medium">Reply</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {replyingTo === item.id && (
            <div className="mt-3 flex gap-3 items-start">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Add a reply..."
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={() => handleReplySubmit(item.id)}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                Reply
              </button>
            </div>
          )}
        </div>
      ))}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[90%] sm:w-[400px] shadow-lg">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Delete comment
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to delete this comment? This will remove the comment and cannot
              be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-md text-sm"
              >
                NO, CANCEL
              </button>
              <button
                onClick={handleConfirmDelete}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm"
              >
                YES, DELETE
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyComments;
