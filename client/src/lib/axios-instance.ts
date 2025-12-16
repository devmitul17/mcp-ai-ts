import axios from "axios";

export const baseURL = import.meta.env.VITE_API_URL;

const Axios = axios.create({
  baseURL,
  headers: { "X-Custom-Header": "foobar" },
});

export default Axios;
