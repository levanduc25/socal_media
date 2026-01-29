import React from "react";
import "./Feed.module.css";
import { BiLike, FaComment } from "react-icons/bi";

const Feed = ({ posts }) => {
  return (
    <div className="feed">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
};
const PostItem = ({ post }) => {
  return (
    <div className="post-item">
      <div className="post-header">
        <img src={post.user.avatar} />
        <span> {post.user.fullname}</span>
      </div>
      <p>{post.content}</p>
      <div className="post-actions">
        <BiLike /> {post.likesCount}
        <FaComment /> {post.commentCount}
      </div>
    </div>
  );
};

export { Feed, PostItem };
