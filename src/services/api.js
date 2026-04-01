import axios from "axios";

const BASE_URL = "http://localhost/smart-fridge/";

export const getFridgeData = () => {
  return axios.get(BASE_URL + "getData.php");
};