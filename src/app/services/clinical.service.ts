import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { Router } from '@angular/router';

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface ProductCatalogItem {
  id: string;
  name: string;
  keyFeatures: string[];
  imageUrl: string;
  price: number;
  reviews: Review[];
  averageRating: number;
}

const INITIAL_CATALOG: ProductCatalogItem[] = [
  {
    id: 'omega3',
    name: 'Atomy Alaska E-Omega 3',
    keyFeatures: ['EPA & DHA 700mg', 'Vitamin E 69.49%'],
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDnKz1d72IyJIANrYf9LQD_ZkfWg-HuiFvmCvJHRBos6W1Ql2Jts2UCIm-D3Wj352q39D1wKN1ts5zzShx0T9X6x3wLuud1ek6ZN3-he8ZCCNeId4DMMLn4Nd5p9qX9RncxybaB-ZFj3Vhr6Ho2PBZrZogtD25F9SGiYOMK4qAyMEhvgW3tepBZ0Anj7X6heX3jUZmkpazWtJrCyWJXp2ntQkNVfVm6IxLiHhuZTd8DbjhnF-QVb7ybBXw_4N7SIIcQyP8NdJGfW4c9',
    price: 22.00,
    reviews: [
      { id: '1', author: 'Sarah M.', rating: 5, text: 'Helped lower my triglycerides significantly.', date: '2025-08-15T10:00:00Z' },
      { id: '2', author: 'David K.', rating: 4, text: 'Easy to swallow, no fishy aftertaste.', date: '2025-09-22T14:30:00Z' }
    ],
    averageRating: 4.5
  },
  {
    id: 'vitaminc',
    name: 'Atomy Color Food Vitamin C',
    keyFeatures: ['Vitamin C 500mg', '7 Color Foods'],
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCAellPzunM-bR2hnYMM-LVHp09DqQZFIwa3ldbW9kTOs1eM5g1dmIYHymCOemBNvYCrLs8XQaBU394STmtXAZ15q5cRBtqeYFqh3v4Iri0NvXMDnzg91oSJk2-1eGH8ACT9Vioe4fNBX7XnCHtCjYjj_bj8LafhahZ8jx7nYqRTicThxPp2V4_KUr7B3OhEljouyI7NigT0a_oO1WtX6ycz2u0rwwOd4cdCaaqlF3l6T-nKYb97KKgKBYBXJDa1cREmI71uwg8HtNh',
    price: 19.00,
    reviews: [
      { id: '3', author: 'Emily R.', rating: 5, text: 'Tastes great and keeps my immunity up!', date: '2025-10-01T09:15:00Z' }
    ],
    averageRating: 5.0
  },
  {
    id: 'multivitamin',
    name: 'Atomy Multivitamin',
    keyFeatures: ['Broad Spectrum', 'Base Coverage'],
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD21fiMHttAIcHYgrhIGik93-6xby0jkiRjmsrthaS_b4natWi8BD-_f-VmSuA0OyO2PHkjqDYFINTA02GSGRkH5khOYQ737MJaoyzGLfXkEJiKGZ4wSHhcttn0tlkMx8EFvQwXsY-FJZNohQs4wgELWyqwoVaYsjHVYfX53_1MLL78y2zDydzjtRSwyp43wUIjAWKj03crgTk-WvXsDCa104CVIH2ESHduaWgoiblPHcd2fvvgPetDzfrUW87xngPH2QqVwKiQikfA',
    price: 35.00,
    reviews: [],
    averageRating: 0
  },
  {
    id: 'probiotics',
    name: 'Atomy Probiotics 10+',
    keyFeatures: ['3 Billion Lactobacilli', '12 Types'],
    imageUrl: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&w=400&q=80',
    price: 28.00,
    reviews: [
      { id: '4', author: 'Michael T.', rating: 4, text: 'Good for digestion, noticed a difference in a week.', date: '2025-11-10T11:20:00Z' }
    ],
    averageRating: 4.0
  },
  {
    id: 'hemohim',
    name: 'Atomy HemoHIM',
    keyFeatures: ['Immune Support', 'Patented Formula'],
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80',
    price: 92.00,
    reviews: [
      { id: '5', author: 'Linda B.', rating: 5, text: 'Gives me so much energy. A lifesaver!', date: '2025-12-05T16:45:00Z' }
    ],
    averageRating: 5.0
  }
];

export interface UserProfileInput {
  file?: File;
  symptomsText?: string;
  selectedSymptoms?: string[];
  goals?: string[];
  allergies?: string;
  conditions?: string;
}

export interface AnalysisResult {
  summary: string;
  potentialCauses: string[];
  extractionLog: string[];
  recommendations: {
    productId: string;
    product?: ProductCatalogItem;
    matchScore: number;
    isPrimary: boolean;
    rationale: string;
    comparison: {
      requirement: string;
      productSpec: string;
      status: string;
      fulfillmentPercentage: number;
    }[];
    clinicalNote: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ClinicalService {
  catalog = signal<ProductCatalogItem[]>(INITIAL_CATALOG);
  inputData = signal<UserProfileInput>({});
  analysisResult = signal<AnalysisResult | null>(null);
  isAnalyzing = signal(false);

  constructor(private router: Router) {}

  addReview(productId: string, rating: number, text: string) {
    this.catalog.update(cat => cat.map(p => {
      if (p.id === productId) {
        const newReview: Review = {
          id: Date.now().toString(),
          author: 'Current User',
          rating,
          text,
          date: new Date().toISOString()
        };
        const reviews = [newReview, ...p.reviews];
        const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
        return { ...p, reviews, averageRating };
      }
      return p;
    }));

    // Update the analysis result to reflect the new review in the product reference
    const currentResult = this.analysisResult();
    if (currentResult) {
      this.analysisResult.update(res => {
        if (!res) return res;
        return {
          ...res,
          recommendations: res.recommendations.map(r => {
            if (r.productId === productId) {
              return { ...r, product: this.catalog().find(c => c.id === productId) };
            }
            return r;
          })
        };
      });
    }
  }

  async analyze() {
    this.isAnalyzing.set(true);
    this.router.navigate(['/analyzing']);

    try {
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      const data = this.inputData();

      const parts: any[] = [];
      if (data.file) {
        const base64 = await this.fileToBase64(data.file);
        parts.push({
          inlineData: {
            data: base64,
            mimeType: data.file.type
          }
        });
      }

      const prompt = `You are a clinical AI assistant. Analyze the provided user profile, symptoms, and prescription image.
User Profile:
- Goals: ${data.goals?.join(', ') || 'None specified'}
- Allergies: ${data.allergies || 'None specified'}
- Other Conditions: ${data.conditions || 'None specified'}
- Selected Symptoms: ${data.selectedSymptoms?.join(', ') || 'None specified'}
- Symptom Description: ${data.symptomsText || 'None specified'}

Identify the key medical directives, required active compounds, dosages, and potential underlying causes or nutritional needs.
Match these requirements against the following catalog of Atomy products:
${JSON.stringify(this.catalog().map(p => ({ id: p.id, name: p.name, keyFeatures: p.keyFeatures })), null, 2)}

Return a JSON response matching the schema. Ensure 'status' is one of: 'Exact Match', 'Slight Variance', 'Exceeds', or 'Missing'.
Include 'potentialCauses' (array of strings) based on the symptoms.
Include a 'rationale' (string) for each recommendation explaining why it fits their specific goals, conditions, and symptoms.`;

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              potentialCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              extractionLog: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    matchScore: { type: Type.NUMBER },
                    isPrimary: { type: Type.BOOLEAN },
                    rationale: { type: Type.STRING },
                    comparison: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          requirement: { type: Type.STRING },
                          productSpec: { type: Type.STRING },
                          status: { type: Type.STRING },
                          fulfillmentPercentage: { type: Type.NUMBER }
                        }
                      }
                    },
                    clinicalNote: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      const resultText = response.text;
      if (resultText) {
        const parsed: AnalysisResult = JSON.parse(resultText);
        parsed.recommendations = parsed.recommendations.map(r => ({
          ...r,
          product: this.catalog().find(p => p.id === r.productId)
        })).filter(r => r.product);

        this.analysisResult.set(parsed);
        this.router.navigate(['/results']);
      }
    } catch (error) {
      console.error('Analysis failed', error);
      this.router.navigate(['/']);
    } finally {
      this.isAnalyzing.set(false);
    }
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  }
}
