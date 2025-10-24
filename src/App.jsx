import React from "react";

import MyComments from "./components/MyComments";
import AppContextProvider from "./context/AppContext";
import Footer from "./components/Footer";

const App = () => {
  return (
    <div>
      <AppContextProvider>
        <MyComments />
        <Footer />
      </AppContextProvider>
    </div>
  );
};

export default App;
