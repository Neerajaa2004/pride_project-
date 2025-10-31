import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Plus, TrendingUp, TrendingDown, Minus, Heart, Scale, Droplets, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type HealthMetric = {
  id: string;
  metric_type: string;
  value: any;
  notes: string | null;
  recorded_at: string;
};

export default function Metrics() {
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [metricType, setMetricType] = useState("weight");
  const [metricValue, setMetricValue] = useState("");
  const [metricValue2, setMetricValue2] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data, error } = await supabase
      .from("health_metrics")
      .select("*")
      .eq("user_id", user.id)
      .order("recorded_at", { ascending: false })
      .limit(20);

    if (error) {
      toast.error("Failed to load metrics");
    } else {
      setMetrics(data || []);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    let valueData: any;
    if (metricType === "blood_pressure") {
      valueData = { systolic: parseFloat(metricValue), diastolic: parseFloat(metricValue2) };
    } else if (metricType === "bmi") {
      const height = parseFloat(metricValue);
      const weight = parseFloat(metricValue2);
      const bmi = (weight / (height * height)) * 703; // Using imperial units
      valueData = { height, weight, bmi: bmi.toFixed(1) };
    } else {
      valueData = { value: parseFloat(metricValue) };
    }

    const { error } = await supabase.from("health_metrics").insert({
      user_id: user.id,
      metric_type: metricType,
      value: valueData,
      notes,
    });

    if (error) {
      toast.error("Failed to add metric");
    } else {
      toast.success("Metric recorded successfully");
      setMetricValue("");
      setMetricValue2("");
      setNotes("");
      setIsAdding(false);
      loadMetrics();
    }
  };

  const getHealthAdvice = (metric: HealthMetric) => {
    const type = metric.metric_type;
    const value = metric.value;

    switch (type) {
      case "weight":
        return "💡 AI Suggestion: Track your weight regularly to maintain a healthy lifestyle. Consider weighing yourself at the same time each day for consistency. If you're trying to lose weight, aim for 0.5-1 lb per week through diet and exercise.";
      case "blood_pressure":
        if (value.systolic > 140 || value.diastolic > 90) {
          return "🚨 AI Alert: Your blood pressure is in the hypertensive crisis range. Seek immediate medical attention. In the meantime, rest in a comfortable position and avoid stress.";
        } else if (value.systolic > 130 || value.diastolic > 80) {
          return "⚠️ AI Warning: Your blood pressure is elevated (Stage 1 Hypertension). Consider lifestyle changes: reduce sodium intake, increase physical activity, maintain healthy weight, and limit alcohol. Consult a healthcare provider for personalized advice.";
        } else if (value.systolic < 90 || value.diastolic < 60) {
          return "⚠️ AI Note: Your blood pressure is low. Stay hydrated, avoid sudden position changes, and consult a doctor if you experience dizziness or fatigue.";
        }
        return "✅ AI Confirmation: Your blood pressure is within the normal range. Continue healthy habits like regular exercise, balanced diet, and stress management to maintain this.";
      case "cholesterol":
        if (value.value > 240) {
          return "🚨 AI Alert: Your cholesterol is very high. This significantly increases heart disease risk. Consult a healthcare provider immediately for treatment options including medication and lifestyle changes.";
        } else if (value.value > 200) {
          return "⚠️ AI Warning: Your cholesterol is borderline high. Focus on heart-healthy foods: reduce saturated fats, increase fiber intake, and incorporate omega-3 rich foods like fish and nuts.";
        }
        return "✅ AI Confirmation: Your cholesterol level is healthy. Maintain this by eating a balanced diet low in trans fats and high in fruits, vegetables, and whole grains.";
      case "bmi":
        const bmi = parseFloat(value.bmi);
        if (bmi < 18.5) return "⚠️ AI Concern: You're underweight (BMI < 18.5). This may indicate nutritional deficiencies. Consider consulting a healthcare provider. Focus on nutrient-dense foods and possibly strength training to build muscle mass.";
        if (bmi >= 18.5 && bmi < 25) return "✅ AI Confirmation: Your BMI is in the healthy range. Maintain this through balanced nutrition and regular physical activity.";
        if (bmi >= 25 && bmi < 30) return "💡 AI Suggestion: You're overweight. While BMI is just one indicator, consider gradual weight loss through sustainable changes: increase daily movement, portion control, and nutrient-rich foods.";
        return "⚠️ AI Warning: Your BMI indicates obesity. This increases risk for various health conditions. Consult a healthcare provider for comprehensive assessment and personalized weight management plan.";
      case "activity":
        if (value.value < 30) {
          return "💡 AI Recommendation: Aim for at least 150 minutes of moderate aerobic activity or 75 minutes of vigorous activity weekly, plus strength training twice a week. Start small - even 10-minute walks daily can build momentum!";
        } else if (value.value >= 30 && value.value < 60) {
          return "✅ AI Positive: Good job getting some activity! To maximize benefits, consider adding variety - mix cardio, strength training, and flexibility exercises.";
        }
        return "🎉 AI Praise: Excellent activity level! You're meeting or exceeding recommendations. Consider tracking different types of exercise for well-rounded fitness.";
      default:
        return "🤖 AI Tip: Regular health monitoring is key to prevention. Consider discussing your metrics with a healthcare provider for personalized insights and goals.";
    }
  };

  const getMetricIcon = (type: string) => {
    switch (type) {
      case "blood_pressure":
        return <Heart className="h-5 w-5 text-red-500" />;
      case "weight":
        return <Scale className="h-5 w-5 text-blue-500" />;
      case "cholesterol":
        return <Droplets className="h-5 w-5 text-yellow-500" />;
      case "activity":
        return <Zap className="h-5 w-5 text-green-500" />;
      default:
        return <Activity className="h-5 w-5 text-primary" />;
    }
  };

  const formatMetricValue = (metric: HealthMetric) => {
    const type = metric.metric_type;
    const value = metric.value;

    switch (type) {
      case "blood_pressure":
        return `${value.systolic}/${value.diastolic} mmHg`;
      case "bmi":
        return `BMI: ${value.bmi}`;
      case "weight":
        return `${value.value} lbs`;
      case "cholesterol":
        return `${value.value} mg/dL`;
      case "activity":
        return `${value.value} minutes`;
      default:
        return JSON.stringify(value);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Health Metrics</h1>
              <p className="text-muted-foreground mt-1">
                Track and monitor your vital health indicators
              </p>
            </div>
            <Button onClick={() => setIsAdding(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Metric
            </Button>
          </div>

          {isAdding && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Record New Metric</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Metric Type</Label>
                    <Select value={metricType} onValueChange={setMetricType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weight">Weight</SelectItem>
                        <SelectItem value="blood_pressure">Blood Pressure</SelectItem>
                        <SelectItem value="cholesterol">Cholesterol</SelectItem>
                        <SelectItem value="bmi">BMI</SelectItem>
                        <SelectItem value="activity">Physical Activity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {metricType === "blood_pressure" ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Systolic</Label>
                        <Input
                          type="number"
                          value={metricValue}
                          onChange={(e) => setMetricValue(e.target.value)}
                          required
                          placeholder="120"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Diastolic</Label>
                        <Input
                          type="number"
                          value={metricValue2}
                          onChange={(e) => setMetricValue2(e.target.value)}
                          required
                          placeholder="80"
                        />
                      </div>
                    </div>
                  ) : metricType === "bmi" ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Height (inches)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={metricValue}
                          onChange={(e) => setMetricValue(e.target.value)}
                          required
                          placeholder="70"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Weight (lbs)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={metricValue2}
                          onChange={(e) => setMetricValue2(e.target.value)}
                          required
                          placeholder="150"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label>
                        Value{" "}
                        {metricType === "weight" && "(lbs)"}
                        {metricType === "cholesterol" && "(mg/dL)"}
                        {metricType === "activity" && "(minutes)"}
                      </Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={metricValue}
                        onChange={(e) => setMetricValue(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Notes (optional)</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any additional notes..."
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit">Save Metric</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAdding(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {metrics.map((metric) => (
              <Card key={metric.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        {getMetricIcon(metric.metric_type)}
                      </div>
                      <div>
                        <CardTitle className="capitalize">
                          {metric.metric_type.replace("_", " ")}
                        </CardTitle>
                        <CardDescription>
                          {new Date(metric.recorded_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {formatMetricValue(metric)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-sm font-medium">{getHealthAdvice(metric)}</p>
                    </div>
                    {metric.notes && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Notes:</span> {metric.notes}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {metrics.length === 0 && !isAdding && (
              <Card className="border-2 border-dashed">
                <CardContent className="pt-6 text-center py-12">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No health metrics recorded yet. Start tracking your health today!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
