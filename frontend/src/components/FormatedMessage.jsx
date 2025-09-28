import React from "react";
import { Link } from "react-router-dom";

const FormatedMessage = ({message}) => {
  const numbers = [];

  const newMessage = message.replace(/\[стр\. (\d+)\]/g, (_, num) => {
    numbers.push(num);
    return "@";
  });

  const parts = newMessage.split("@");

  return (
    <p className="text-sm break-words">
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < numbers.length && (
            <Link
              to={`/docs/codex_education/${numbers[index]}`}
              className="inline text-blue-300 hover:text-blue-400 text-sm font-medium transition duration-200 py-2 lg:py-0"
            >
              Ссылка на источник
            </Link>
          )}
        </span>
      ))}
    </p>
  );
};

export default FormatedMessage;
