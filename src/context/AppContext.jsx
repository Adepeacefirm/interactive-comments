import React, { createContext, useEffect, useState } from "react";

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
  const [data, setData] = useState({});
  const fetchData = async () => {
    try {
      const res = await fetch("/data.json");
      if (!res.ok) {
        throw new Error("Response not recieved");
      }
      const info = await res.json();
      console.log(info);
      setData(info);
      localStorage.setItem("commentsData", JSON.stringify(info));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const savedData = localStorage.getItem("commentsData");
    if (savedData) {
      setData(JSON.parse(savedData));
    } else {
      fetchData();
    }
  }, []);

  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      localStorage.setItem("commentsData", JSON.stringify(data));
    }
  }, [data]);

  const value = {
    data,
    setData,
    fetchData,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;
