import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";

const Footer = () => {
  const { data, setData } = useContext(AppContext);
  const [newComment, setNewComment] = useState("");

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const newObj = {
      id: Date.now(),
      content: newComment,
      createdAt: "Just now",
      score: 0,
      user: {
        image: { png: data.currentUser.image.png },
        username: data.currentUser?.username || "currentUser",
      },
      replies: [],
    };

    const updatedComments = [newObj, ...data.comments];
    setData({ ...data, comments: updatedComments });
    setNewComment("");
  };

  return (
    <main className="w-[90%] lg:w-[50%] mx-auto bg-white mt-5 mb-10 p-3">
      <div className="mt-3 flex gap-3 items-start mb-5 cursor-pointer">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="w-[8%]">
          <img
            src={data.currentUser?.image?.png}
            alt="user avatar"
            className="rounded-full"
          />
        </div>
        <button
          onClick={handleAddComment}
          className="bg-purple600 hover:bg-purple600/50 text-white py-2 px-5 text-sm rounded-md cursor-pointer"
        >
          SEND
        </button>
      </div>
    </main>
  );
};

export default Footer;
