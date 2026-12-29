"use client";

// A submit button that asks "Are you sure?" first. Use it for things that
// can't be undone, like deleting.
export default function ConfirmButton({ message, children, className }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
