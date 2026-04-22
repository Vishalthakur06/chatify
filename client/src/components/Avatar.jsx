const colors = [
  "bg-indigo-500", "bg-purple-500", "bg-pink-500",
  "bg-blue-500", "bg-green-500", "bg-orange-500", "bg-teal-500",
];

const getColor = (name = "") => colors[name.charCodeAt(0) % colors.length];

const Avatar = ({ name = "", avatar = "", size = "md", online }) => {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const sizeClass = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-20 h-20 text-2xl" }[size];

  return (
    <div className="relative inline-flex shrink-0">
      {avatar ? (
        <img src={avatar} alt={name} className={`${sizeClass} rounded-full object-cover`} />
      ) : (
        <div className={`${sizeClass} ${getColor(name)} rounded-full flex items-center justify-center text-white font-semibold`}>
          {initials}
        </div>
      )}
      {online !== undefined && (
        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-800 ${online ? "bg-green-400" : "bg-gray-400"}`} />
      )}
    </div>
  );
};

export default Avatar;
