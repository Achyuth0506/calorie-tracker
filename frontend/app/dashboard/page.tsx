'use client';

import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [meals, setMeals] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);
  const [mealType, setMealType] = useState('');
  const [selectedFood, setSelectedFood] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      const profileRes = await api.get('/users/profile');
      setProfile(profileRes.data);

      const summaryRes = await api.get(
        `/meals/summary?date=${today}`
      );
      setSummary(summaryRes.data);

      const mealsRes = await api.get('/meals');
      setMeals(mealsRes.data);

      const foodsRes = await api.get('/foods');
      setFoods(foodsRes.data);

    } catch (err) {
      localStorage.removeItem('token');
      router.push('/');
    }
  };

  const createMeal = async () => {
    if (!mealType) return;

    await api.post('/meals', {
      type: mealType,
      date: new Date().toISOString(),
    });

    setMealType('');
    fetchData();
  };

  const addFoodToMeal = async (mealId: string) => {
    if (!selectedFood) return;

    await api.post(`/meals/${mealId}/items`, {
      foodId: selectedFood,
      quantity: Number(quantity),
    });

    setSelectedFood('');
    setQuantity(1);
    fetchData();
  };

  if (!profile || !summary) return <div>Loading...</div>;

  const progressPercent =
    profile.targetCalories
      ? Math.min(
          (summary.totalCalories / profile.targetCalories) * 100,
          100
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-100 p-8 space-y-6">

      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Calories */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2">
          Daily Calories
        </h2>

        <p>
          {summary.totalCalories} / {profile.targetCalories}
        </p>

        <div className="w-full bg-gray-200 rounded-full h-4 mt-3">
          <div
            className="bg-blue-600 h-4 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Add Meal */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">
          Add Meal
        </h2>

        <div className="flex gap-2">
          <select
            className="border p-2 rounded w-full"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
          >
            <option value="">Select Meal</option>
            <option value="BREAKFAST">BREAKFAST</option>
            <option value="LUNCH">LUNCH</option>
            <option value="DINNER">DINNER</option>
            <option value="SNACK">SNACK</option>
          </select>

          <button
            onClick={createMeal}
            className="bg-green-600 text-white px-4 rounded"
          >
            Add
          </button>
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-4">
        {meals.map((meal) => (
          <div
            key={meal.id}
            className="bg-white p-6 rounded-xl shadow"
          >
            <h3 className="font-semibold mb-3">
              {meal.type}
            </h3>

            {/* Add Food */}
            <div className="flex gap-2 mb-3">
              <select
                className="border p-2 rounded w-full"
                value={selectedFood}
                onChange={(e) => setSelectedFood(e.target.value)}
              >
                <option value="">Select Food</option>
                {foods.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} ({food.calories} cal)
                  </option>
                ))}
              </select>

              <input
                type="number"
                className="border p-2 rounded w-24"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />

              <button
                onClick={() => addFoodToMeal(meal.id)}
                className="bg-blue-600 text-white px-4 rounded"
              >
                Add
              </button>
            </div>

            {/* Show Meal Items */}
            {meal.items?.map((item: any) => (
              <div key={item.id} className="text-sm">
                {item.food.name} × {item.quantity}
              </div>
            ))}
          </div>
        ))}
      </div>

    </div>
  );
}