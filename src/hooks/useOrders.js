import { useEffect, useState } from "react";
import { subscribeOrders } from "../services/orderService";

/** Live list of orders for the admin dashboard. */
export default function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeOrders(
        (list) => {
          setOrders(list);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError("Could not load orders. Check your Firestore rules and admin UID.");
          setLoading(false);
        }
      ),
    []
  );

  return { orders, loading, error };
}
