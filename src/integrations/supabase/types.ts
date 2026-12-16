export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_user_id: string
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_user_id?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      agent_task_events: {
        Row: {
          business_id: string | null
          completed_at: string | null
          error_message: string | null
          id: string
          idempotency_key: string
          input: NonNullable<Json>
          output: Json | null
          started_at: string
          status: string
          task_id: string
          tool_name: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          completed_at?: string | null
          error_message?: string | null
          id?: string
          idempotency_key: string
          input?: NonNullable<Json>
          output?: Json | null
          started_at?: string
          status: string
          task_id: string
          tool_name: string
        }
        Update: {
          business_id?: string | null
          completed_at?: string | null
          error_message?: string | null
          id?: string
          idempotency_key?: string
          input?: NonNullable<Json>
          output?: Json | null
          started_at?: string
          status?: string
          task_id?: string
          tool_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_task_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_task_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_tasks: {
        Row: {
          active_rate_limit_request_id: string | null
          actual_credits: number
          business_id: string | null
          claimed_at: string | null
          completed_at: string | null
          conversation_id: string
          created_at: string
          error_code: string | null
          execution_checkpoint: NonNullable<Json>
          id: string
          input_message_id: string | null
          input_text: string
          input_tokens: number
          lease_expires_at: string | null
          output_tokens: number
          pause_reason: string | null
          paused_at: string | null
          provider_cost_usd: number | null
          provider_model: string | null
          provider_request_id: string | null
          provider_usage_details: NonNullable<Json>
          request_id: string
          reservation_id: string | null
          reserved_credits: number
          result_text: string | null
          resume_count: number
          status: string
          tool_calls: NonNullable<Json>
          updated_at: string
          user_id: string
          workspace_item_id: string | null
        }
        ComputedFields: never
        Insert: {
          active_rate_limit_request_id?: string | null
          actual_credits?: number
          business_id?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          conversation_id: string
          created_at?: string
          error_code?: string | null
          execution_checkpoint?: NonNullable<Json>
          id?: string
          input_message_id?: string | null
          input_text: string
          input_tokens?: number
          lease_expires_at?: string | null
          output_tokens?: number
          pause_reason?: string | null
          paused_at?: string | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          provider_usage_details?: NonNullable<Json>
          request_id: string
          reservation_id?: string | null
          reserved_credits?: number
          result_text?: string | null
          resume_count?: number
          status?: string
          tool_calls?: NonNullable<Json>
          updated_at?: string
          user_id: string
          workspace_item_id?: string | null
        }
        Update: {
          active_rate_limit_request_id?: string | null
          actual_credits?: number
          business_id?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          conversation_id?: string
          created_at?: string
          error_code?: string | null
          execution_checkpoint?: NonNullable<Json>
          id?: string
          input_message_id?: string | null
          input_text?: string
          input_tokens?: number
          lease_expires_at?: string | null
          output_tokens?: number
          pause_reason?: string | null
          paused_at?: string | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          provider_usage_details?: NonNullable<Json>
          request_id?: string
          reservation_id?: string | null
          reserved_credits?: number
          result_text?: string | null
          resume_count?: number
          status?: string
          tool_calls?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          workspace_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_tasks_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "business_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_tasks_input_message_id_fkey"
            columns: ["input_message_id"]
            isOneToOne: false
            referencedRelation: "business_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_tasks_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_tasks_workspace_item_id_fkey"
            columns: ["workspace_item_id"]
            isOneToOne: false
            referencedRelation: "workspace_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_accounts: {
        Row: {
          daily_credits_remaining: number
          daily_reset_on: string | null
          debt_credits: number
          purchased_credits: number
          reserved_credits: number
          subscription_credits: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_credits_remaining?: number
          daily_reset_on?: string | null
          debt_credits?: number
          purchased_credits?: number
          reserved_credits?: number
          subscription_credits?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          daily_credits_remaining?: number
          daily_reset_on?: string | null
          debt_credits?: number
          purchased_credits?: number
          reserved_credits?: number
          subscription_credits?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_credit_ledger: {
        Row: {
          amount: number
          bucket: string
          business_id: string | null
          created_at: string
          entry_type: string
          id: string
          idempotency_key: string
          note: string | null
          reservation_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bucket: string
          business_id?: string | null
          created_at?: string
          entry_type: string
          id?: string
          idempotency_key: string
          note?: string | null
          reservation_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          bucket?: string
          business_id?: string | null
          created_at?: string
          entry_type?: string
          id?: string
          idempotency_key?: string
          note?: string | null
          reservation_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_ledger_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_credit_ledger_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_packages: {
        Row: {
          active: boolean
          code: string
          created_at: string
          credits: number
          currency: string
          currency_precision: number
          description: string | null
          id: string
          name: string
          price_minor: number
          pricing_version: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          credits: number
          currency?: string
          currency_precision?: number
          description?: string | null
          id?: string
          name: string
          price_minor: number
          pricing_version?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          credits?: number
          currency?: string
          currency_precision?: number
          description?: string | null
          id?: string
          name?: string
          price_minor?: number
          pricing_version?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      ai_credit_reservations: {
        Row: {
          business_id: string | null
          created_at: string
          daily_bucket: number
          id: string
          purchased_bucket: number
          reserved_credits: number
          settled_at: string | null
          status: string
          subscription_bucket: number
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          daily_bucket?: number
          id?: string
          purchased_bucket?: number
          reserved_credits: number
          settled_at?: string | null
          status?: string
          subscription_bucket?: number
          task_id: string
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          daily_bucket?: number
          id?: string
          purchased_bucket?: number
          reserved_credits?: number
          settled_at?: string | null
          status?: string
          subscription_bucket?: number
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_reservations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_events: {
        Row: {
          business_id: string | null
          created_at: string
          credits_charged: number
          id: string
          input_tokens: number
          metadata: NonNullable<Json>
          output_tokens: number
          provider: string
          provider_cost_usd: number
          provider_model: string | null
          provider_request_id: string | null
          reservation_id: string | null
          retail_value_usd: number
          status: string
          task_id: string
          task_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          credits_charged?: number
          id?: string
          input_tokens?: number
          metadata?: NonNullable<Json>
          output_tokens?: number
          provider?: string
          provider_cost_usd?: number
          provider_model?: string | null
          provider_request_id?: string | null
          reservation_id?: string | null
          retail_value_usd?: number
          status: string
          task_id: string
          task_type: string
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          credits_charged?: number
          id?: string
          input_tokens?: number
          metadata?: NonNullable<Json>
          output_tokens?: number
          provider?: string
          provider_cost_usd?: number
          provider_model?: string | null
          provider_request_id?: string | null
          reservation_id?: string | null
          retail_value_usd?: number
          status?: string
          task_id?: string
          task_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_usage_events_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_artifacts: {
        Row: {
          business_id: string
          byte_size: number
          created_at: string
          credits_charged: number
          embedding: string | null
          embedding_model: string | null
          extracted_text: string | null
          file_name: string
          id: string
          last_error: string | null
          metadata: NonNullable<Json>
          mime_type: string
          processing_status: string
          processing_task_id: string | null
          provider_cost_usd: number | null
          provider_model: string | null
          provider_usage_details: NonNullable<Json>
          reservation_id: string | null
          storage_path: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          byte_size: number
          created_at?: string
          credits_charged?: number
          embedding?: string | null
          embedding_model?: string | null
          extracted_text?: string | null
          file_name: string
          id?: string
          last_error?: string | null
          metadata?: NonNullable<Json>
          mime_type: string
          processing_status?: string
          processing_task_id?: string | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_usage_details?: NonNullable<Json>
          reservation_id?: string | null
          storage_path: string
          uploaded_by: string
        }
        Update: {
          business_id?: string
          byte_size?: number
          created_at?: string
          credits_charged?: number
          embedding?: string | null
          embedding_model?: string | null
          extracted_text?: string | null
          file_name?: string
          id?: string
          last_error?: string | null
          metadata?: NonNullable<Json>
          mime_type?: string
          processing_status?: string
          processing_task_id?: string | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_usage_details?: NonNullable<Json>
          reservation_id?: string | null
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_artifacts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_artifacts_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_conversations: {
        Row: {
          business_id: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
          workspace_item_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
          workspace_item_id?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          workspace_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_conversations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_conversations_workspace_item_id_fkey"
            columns: ["workspace_item_id"]
            isOneToOne: false
            referencedRelation: "workspace_items"
            referencedColumns: ["id"]
          },
        ]
      }
      business_creatives: {
        Row: {
          agent_task_id: string | null
          business_id: string
          content_type: string
          created_at: string
          created_by: string
          file_size_bytes: number | null
          id: string
          image_job_id: string | null
          media_type: string
          prompt: string
          provider_model: string
          provider_request_id: string | null
          public_url: string
          status: string
          storage_path: string
          video_job_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_task_id?: string | null
          business_id: string
          content_type: string
          created_at?: string
          created_by: string
          file_size_bytes?: number | null
          id?: string
          image_job_id?: string | null
          media_type: string
          prompt: string
          provider_model: string
          provider_request_id?: string | null
          public_url: string
          status?: string
          storage_path: string
          video_job_id?: string | null
        }
        Update: {
          agent_task_id?: string | null
          business_id?: string
          content_type?: string
          created_at?: string
          created_by?: string
          file_size_bytes?: number | null
          id?: string
          image_job_id?: string | null
          media_type?: string
          prompt?: string
          provider_model?: string
          provider_request_id?: string | null
          public_url?: string
          status?: string
          storage_path?: string
          video_job_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_creatives_agent_task_id_fkey"
            columns: ["agent_task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_creatives_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_creatives_image_job_id_fkey"
            columns: ["image_job_id"]
            isOneToOne: false
            referencedRelation: "image_generation_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_creatives_video_job_fk"
            columns: ["video_job_id"]
            isOneToOne: false
            referencedRelation: "video_generation_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      business_intelligence_preferences: {
        Row: {
          business_id: string
          consent_version: string | null
          consented_at: string | null
          revoked_at: string | null
          share_anonymized_campaign_data: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          consent_version?: string | null
          consented_at?: string | null
          revoked_at?: string | null
          share_anonymized_campaign_data?: boolean
          updated_at?: string
        }
        Update: {
          business_id?: string
          consent_version?: string | null
          consented_at?: string | null
          revoked_at?: string | null
          share_anonymized_campaign_data?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_intelligence_preferences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_knowledge: {
        Row: {
          business_id: string
          category: string
          confidence: number
          created_at: string
          created_by: string | null
          embedding: string | null
          embedding_model: string | null
          fact_status: string
          id: string
          knowledge_key: string
          source_id: string | null
          source_type: string
          supersedes_id: string | null
          updated_at: string
          valid_until: string | null
          value: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category: string
          confidence?: number
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          embedding_model?: string | null
          fact_status?: string
          id?: string
          knowledge_key: string
          source_id?: string | null
          source_type: string
          supersedes_id?: string | null
          updated_at?: string
          valid_until?: string | null
          value: NonNullable<Json>
          version?: number
        }
        Update: {
          business_id?: string
          category?: string
          confidence?: number
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          embedding_model?: string | null
          fact_status?: string
          id?: string
          knowledge_key?: string
          source_id?: string | null
          source_type?: string
          supersedes_id?: string | null
          updated_at?: string
          valid_until?: string | null
          value?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "business_knowledge_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_knowledge_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "business_knowledge"
            referencedColumns: ["id"]
          },
        ]
      }
      business_knowledge_review_events: {
        Row: {
          actor_user_id: string
          business_id: string
          created_at: string
          id: string
          knowledge_id: string
          new_status: string
          note: string | null
          previous_status: string | null
        }
        ComputedFields: never
        Insert: {
          actor_user_id: string
          business_id: string
          created_at?: string
          id?: string
          knowledge_id: string
          new_status: string
          note?: string | null
          previous_status?: string | null
        }
        Update: {
          actor_user_id?: string
          business_id?: string
          created_at?: string
          id?: string
          knowledge_id?: string
          new_status?: string
          note?: string | null
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_knowledge_review_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_knowledge_review_events_knowledge_id_fkey"
            columns: ["knowledge_id"]
            isOneToOne: false
            referencedRelation: "business_knowledge"
            referencedColumns: ["id"]
          },
        ]
      }
      business_learning_patterns: {
        Row: {
          average_confidence: number
          business_id: string
          evidence_source: string
          experiment_type: string
          expires_at: string
          id: string
          inconclusive_count: number
          mixed_count: number
          negative_count: number
          positive_count: number
          positive_rate: number
          refreshed_at: string
          sample_size: number
        }
        ComputedFields: never
        Insert: {
          average_confidence: number
          business_id: string
          evidence_source: string
          experiment_type: string
          expires_at: string
          id?: string
          inconclusive_count: number
          mixed_count: number
          negative_count: number
          positive_count: number
          positive_rate: number
          refreshed_at?: string
          sample_size: number
        }
        Update: {
          average_confidence?: number
          business_id?: string
          evidence_source?: string
          experiment_type?: string
          expires_at?: string
          id?: string
          inconclusive_count?: number
          mixed_count?: number
          negative_count?: number
          positive_count?: number
          positive_rate?: number
          refreshed_at?: string
          sample_size?: number
        }
        Relationships: [
          {
            foreignKeyName: "business_learning_patterns_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_messages: {
        Row: {
          business_id: string | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          input_tokens: number | null
          output_tokens: number | null
          provider_cost_usd: number | null
          provider_model: string | null
          provider_request_id: string | null
          role: string
          task_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          input_tokens?: number | null
          output_tokens?: number | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          role: string
          task_id?: string | null
          user_id: string
        }
        Update: {
          business_id?: string | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          input_tokens?: number | null
          output_tokens?: number | null
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          role?: string
          task_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_messages_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "business_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_messages_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      business_onboarding_drafts: {
        Row: {
          created_at: string
          current_step: number
          id: string
          profile: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_step?: number
          id?: string
          profile?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_step?: number
          id?: string
          profile?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_rate_limit_events: {
        Row: {
          bucket_key: string
          business_id: string
          completed_at: string | null
          created_at: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          business_id: string
          completed_at?: string | null
          created_at?: string
          request_id: string
        }
        Update: {
          bucket_key?: string
          business_id?: string
          completed_at?: string | null
          created_at?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_rate_limit_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          brand_preferences: string | null
          business_type: string | null
          challenges: string | null
          created_at: string
          description: string | null
          goals: string | null
          id: string
          initial_budget_currency: string | null
          initial_budget_minor: number | null
          location: string | null
          marketing_status: string
          name: string
          owner_id: string
          pricing: string | null
          products: string | null
          target_customers: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          brand_preferences?: string | null
          business_type?: string | null
          challenges?: string | null
          created_at?: string
          description?: string | null
          goals?: string | null
          id?: string
          initial_budget_currency?: string | null
          initial_budget_minor?: number | null
          location?: string | null
          marketing_status?: string
          name: string
          owner_id?: string
          pricing?: string | null
          products?: string | null
          target_customers?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          brand_preferences?: string | null
          business_type?: string | null
          challenges?: string | null
          created_at?: string
          description?: string | null
          goals?: string | null
          id?: string
          initial_budget_currency?: string | null
          initial_budget_minor?: number | null
          location?: string | null
          marketing_status?: string
          name?: string
          owner_id?: string
          pricing?: string | null
          products?: string | null
          target_customers?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      campaign_agent_permissions: {
        Row: {
          allow_agent_pause: boolean
          business_id: string
          monitoring_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_agent_pause?: boolean
          business_id: string
          monitoring_enabled?: boolean
          updated_at?: string
        }
        Update: {
          allow_agent_pause?: boolean
          business_id?: string
          monitoring_enabled?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_agent_permissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_assignments: {
        Row: {
          accepted_at: string
          accrued_minor: number
          business_id: string
          campaign_id: string
          cap_minor: number
          creator_id: string
          currency: string
          id: string
          payout_fee_rate: number
          status: string
          updated_at: string
          view_rate_minor: number
          watch_hour_rate_minor: number
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accrued_minor?: number
          business_id: string
          campaign_id: string
          cap_minor: number
          creator_id: string
          currency: string
          id?: string
          payout_fee_rate: number
          status?: string
          updated_at?: string
          view_rate_minor: number
          watch_hour_rate_minor: number
        }
        Update: {
          accepted_at?: string
          accrued_minor?: number
          business_id?: string
          campaign_id?: string
          cap_minor?: number
          creator_id?: string
          currency?: string
          id?: string
          payout_fee_rate?: number
          status?: string
          updated_at?: string
          view_rate_minor?: number
          watch_hour_rate_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "campaign_assignments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_assignments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "creator_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_monitoring_runs: {
        Row: {
          action_taken: string | null
          analysis: NonNullable<Json>
          approval_status: string
          business_id: string
          campaign_id: string
          completed_at: string | null
          created_at: string
          decision: string | null
          error_message: string | null
          execution_error: string | null
          execution_started_at: string | null
          id: string
          lease_expires_at: string | null
          metrics_snapshot: NonNullable<Json>
          proposed_action: NonNullable<Json>
          provider_cost_usd: number | null
          provider_model: string | null
          provider_request_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scheduled_at: string
          started_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          analysis?: NonNullable<Json>
          approval_status?: string
          business_id: string
          campaign_id: string
          completed_at?: string | null
          created_at?: string
          decision?: string | null
          error_message?: string | null
          execution_error?: string | null
          execution_started_at?: string | null
          id?: string
          lease_expires_at?: string | null
          metrics_snapshot?: NonNullable<Json>
          proposed_action?: NonNullable<Json>
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_taken?: string | null
          analysis?: NonNullable<Json>
          approval_status?: string
          business_id?: string
          campaign_id?: string
          completed_at?: string | null
          created_at?: string
          decision?: string | null
          error_message?: string | null
          execution_error?: string | null
          execution_started_at?: string | null
          id?: string
          lease_expires_at?: string | null
          metrics_snapshot?: NonNullable<Json>
          proposed_action?: NonNullable<Json>
          provider_cost_usd?: number | null
          provider_model?: string | null
          provider_request_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_monitoring_runs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_monitoring_runs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_optimization_events: {
        Row: {
          action: string
          business_id: string
          campaign_id: string
          created_at: string
          id: string
          metrics: NonNullable<Json>
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          action: string
          business_id: string
          campaign_id: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          reason: string
          status: string
        }
        Update: {
          action?: string
          business_id?: string
          campaign_id?: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_optimization_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_optimization_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_optimization_policies: {
        Row: {
          auto_pause_daily_spend: boolean
          auto_pause_high_cost: boolean
          auto_pause_high_frequency: boolean
          auto_pause_no_results: boolean
          business_id: string
          cooldown_hours: number
          enabled: boolean
          last_action_at: string | null
          lookback_days: number
          max_cost_per_result_minor: number | null
          max_daily_spend_minor: number | null
          max_frequency: number
          min_clicks: number
          min_results: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_pause_daily_spend?: boolean
          auto_pause_high_cost?: boolean
          auto_pause_high_frequency?: boolean
          auto_pause_no_results?: boolean
          business_id: string
          cooldown_hours?: number
          enabled?: boolean
          last_action_at?: string | null
          lookback_days?: number
          max_cost_per_result_minor?: number | null
          max_daily_spend_minor?: number | null
          max_frequency?: number
          min_clicks?: number
          min_results?: number
          updated_at?: string
        }
        Update: {
          auto_pause_daily_spend?: boolean
          auto_pause_high_cost?: boolean
          auto_pause_high_frequency?: boolean
          auto_pause_no_results?: boolean
          business_id?: string
          cooldown_hours?: number
          enabled?: boolean
          last_action_at?: string | null
          lookback_days?: number
          max_cost_per_result_minor?: number | null
          max_daily_spend_minor?: number | null
          max_frequency?: number
          min_clicks?: number
          min_results?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_optimization_policies_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_performance: {
        Row: {
          business_id: string
          campaign_id: string
          clicks: number
          cost_per_result_minor: number | null
          cpc_minor: number | null
          created_at: string
          date: string
          frequency: number | null
          id: string
          impressions: number
          landing_page_views: number
          raw_metrics: NonNullable<Json>
          reach: number
          result_type: string | null
          results: number
          spend_minor: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          campaign_id: string
          clicks?: number
          cost_per_result_minor?: number | null
          cpc_minor?: number | null
          created_at?: string
          date: string
          frequency?: number | null
          id?: string
          impressions?: number
          landing_page_views?: number
          raw_metrics?: NonNullable<Json>
          reach?: number
          result_type?: string | null
          results?: number
          spend_minor?: number
        }
        Update: {
          business_id?: string
          campaign_id?: string
          clicks?: number
          cost_per_result_minor?: number | null
          cpc_minor?: number | null
          created_at?: string
          date?: string
          frequency?: number | null
          id?: string
          impressions?: number
          landing_page_views?: number
          raw_metrics?: NonNullable<Json>
          reach?: number
          result_type?: string | null
          results?: number
          spend_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "campaign_performance_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_performance_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_publications: {
        Row: {
          assignment_id: string
          business_id: string
          campaign_id: string
          created_at: string
          creator_account_id: string
          creator_id: string
          id: string
          last_synced_at: string | null
          platform: string
          platform_post_id: string | null
          post_url: string
          status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          business_id: string
          campaign_id: string
          created_at?: string
          creator_account_id: string
          creator_id: string
          id?: string
          last_synced_at?: string | null
          platform: string
          platform_post_id?: string | null
          post_url: string
          status?: string
          verified_at?: string | null
        }
        Update: {
          assignment_id?: string
          business_id?: string
          campaign_id?: string
          created_at?: string
          creator_account_id?: string
          creator_id?: string
          id?: string
          last_synced_at?: string | null
          platform?: string
          platform_post_id?: string | null
          post_url?: string
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_publications_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: true
            referencedRelation: "campaign_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_publications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_publications_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "creator_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_publications_creator_account_id_fkey"
            columns: ["creator_account_id"]
            isOneToOne: false
            referencedRelation: "creator_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_submissions: {
        Row: {
          assignment_id: string
          business_id: string
          caption: string
          content_url: string
          created_at: string
          creator_id: string
          id: string
          review: Json | null
          reviewed_at: string | null
          script: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          business_id: string
          caption: string
          content_url: string
          created_at?: string
          creator_id: string
          id?: string
          review?: Json | null
          reviewed_at?: string | null
          script?: string | null
          status?: string
        }
        Update: {
          assignment_id?: string
          business_id?: string
          caption?: string
          content_url?: string
          created_at?: string
          creator_id?: string
          id?: string
          review?: Json | null
          reviewed_at?: string | null
          script?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "campaign_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_submissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          budget_minor: number
          business_id: string
          created_at: string
          created_by: string
          currency: string
          id: string
          last_agent_monitor_at: string | null
          last_synced_at: string | null
          manually_paused: boolean
          name: string
          objective: string
          pause_reason: string | null
          provider: string
          provider_campaign_id: string | null
          provider_data: NonNullable<Json>
          request_id: string | null
          reserved_minor: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_minor: number
          business_id: string
          created_at?: string
          created_by: string
          currency?: string
          id?: string
          last_agent_monitor_at?: string | null
          last_synced_at?: string | null
          manually_paused?: boolean
          name: string
          objective: string
          pause_reason?: string | null
          provider?: string
          provider_campaign_id?: string | null
          provider_data?: NonNullable<Json>
          request_id?: string | null
          reserved_minor?: number
          status?: string
          updated_at?: string
        }
        Update: {
          budget_minor?: number
          business_id?: string
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          last_agent_monitor_at?: string | null
          last_synced_at?: string | null
          manually_paused?: boolean
          name?: string
          objective?: string
          pause_reason?: string | null
          provider?: string
          provider_campaign_id?: string | null
          provider_data?: NonNullable<Json>
          request_id?: string | null
          reserved_minor?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_accounts: {
        Row: {
          created_at: string
          display_name: string | null
          followers: number | null
          id: string
          platform: string
          provider_account_id: string
          status: string
          updated_at: string
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          followers?: number | null
          id?: string
          platform: string
          provider_account_id: string
          status?: string
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          followers?: number | null
          id?: string
          platform?: string
          provider_account_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      creator_campaigns: {
        Row: {
          accrued_minor: number
          approved_at: string | null
          brief: string
          budget_minor: number
          business_id: string
          closed_at: string | null
          committed_minor: number
          created_at: string
          created_by: string
          currency: string
          duration_days: number
          ends_at: string | null
          id: string
          max_creators: number
          objective: string
          per_creator_cap_minor: number
          platforms: string[]
          rationale: string
          requirements: NonNullable<Json>
          status: string
          title: string
          updated_at: string
          view_rate_minor: number
          watch_hour_rate_minor: number
        }
        ComputedFields: never
        Insert: {
          accrued_minor?: number
          approved_at?: string | null
          brief: string
          budget_minor: number
          business_id: string
          closed_at?: string | null
          committed_minor?: number
          created_at?: string
          created_by: string
          currency: string
          duration_days?: number
          ends_at?: string | null
          id?: string
          max_creators: number
          objective: string
          per_creator_cap_minor: number
          platforms?: string[]
          rationale: string
          requirements?: NonNullable<Json>
          status?: string
          title: string
          updated_at?: string
          view_rate_minor: number
          watch_hour_rate_minor: number
        }
        Update: {
          accrued_minor?: number
          approved_at?: string | null
          brief?: string
          budget_minor?: number
          business_id?: string
          closed_at?: string | null
          committed_minor?: number
          created_at?: string
          created_by?: string
          currency?: string
          duration_days?: number
          ends_at?: string | null
          id?: string
          max_creators?: number
          objective?: string
          per_creator_cap_minor?: number
          platforms?: string[]
          rationale?: string
          requirements?: NonNullable<Json>
          status?: string
          title?: string
          updated_at?: string
          view_rate_minor?: number
          watch_hour_rate_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "creator_campaigns_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_earnings: {
        Row: {
          assignment_id: string
          business_id: string
          campaign_id: string
          created_at: string
          creator_id: string
          currency: string
          gross_minor: number
          id: string
          snapshot_id: string
          verified_views: number
          verified_watch_ms: number | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          business_id: string
          campaign_id: string
          created_at?: string
          creator_id: string
          currency: string
          gross_minor: number
          id?: string
          snapshot_id: string
          verified_views: number
          verified_watch_ms?: number | null
        }
        Update: {
          assignment_id?: string
          business_id?: string
          campaign_id?: string
          created_at?: string
          creator_id?: string
          currency?: string
          gross_minor?: number
          id?: string
          snapshot_id?: string
          verified_views?: number
          verified_watch_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_earnings_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "campaign_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_earnings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_earnings_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "creator_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_earnings_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: true
            referencedRelation: "performance_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_payouts: {
        Row: {
          admin_note: string | null
          creator_id: string
          currency: string
          fee_minor: number
          gross_minor: number
          id: string
          net_minor: number
          payout_network: string
          payout_phone: string
          payout_reference: string | null
          processed_at: string | null
          processed_by: string | null
          request_id: string
          requested_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          creator_id: string
          currency: string
          fee_minor: number
          gross_minor: number
          id?: string
          net_minor: number
          payout_network: string
          payout_phone: string
          payout_reference?: string | null
          processed_at?: string | null
          processed_by?: string | null
          request_id: string
          requested_at?: string
          status?: string
        }
        Update: {
          admin_note?: string | null
          creator_id?: string
          currency?: string
          fee_minor?: number
          gross_minor?: number
          id?: string
          net_minor?: number
          payout_network?: string
          payout_phone?: string
          payout_reference?: string | null
          processed_at?: string | null
          processed_by?: string | null
          request_id?: string
          requested_at?: string
          status?: string
        }
        Relationships: []
      }
      creator_profiles: {
        Row: {
          bio: string | null
          country: string
          created_at: string
          display_name: string
          payout_network: string | null
          payout_phone: string | null
          updated_at: string
          user_id: string
          zernio_profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          country?: string
          created_at?: string
          display_name: string
          payout_network?: string | null
          payout_phone?: string | null
          updated_at?: string
          user_id: string
          zernio_profile_id?: string | null
        }
        Update: {
          bio?: string | null
          country?: string
          created_at?: string
          display_name?: string
          payout_network?: string | null
          payout_phone?: string | null
          updated_at?: string
          user_id?: string
          zernio_profile_id?: string | null
        }
        Relationships: []
      }
      deposits: {
        Row: {
          business_id: string
          created_at: string
          currency: string
          fee_minor: number | null
          fee_rate: number | null
          gross_minor: number
          id: string
          net_minor: number | null
          provider_ref: string | null
          status: string
          tx_ref: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          currency: string
          fee_minor?: number | null
          fee_rate?: number | null
          gross_minor: number
          id?: string
          net_minor?: number | null
          provider_ref?: string | null
          status?: string
          tx_ref: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          currency?: string
          fee_minor?: number | null
          fee_rate?: number | null
          gross_minor?: number
          id?: string
          net_minor?: number | null
          provider_ref?: string | null
          status?: string
          tx_ref?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deposits_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_experiments: {
        Row: {
          baseline_value: number | null
          business_id: string
          completed_at: string | null
          confidence: number
          created_at: string
          created_by: string
          evidence_source: string
          evidence_summary: string
          experiment_type: string
          hypothesis: string
          id: string
          idempotency_key: string | null
          intervention: string
          observed_value: number | null
          opportunity_id: string | null
          outcome: string | null
          started_at: string | null
          status: string
          success_metric: string
          target_value: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          baseline_value?: number | null
          business_id: string
          completed_at?: string | null
          confidence?: number
          created_at?: string
          created_by: string
          evidence_source?: string
          evidence_summary?: string
          experiment_type?: string
          hypothesis: string
          id?: string
          idempotency_key?: string | null
          intervention?: string
          observed_value?: number | null
          opportunity_id?: string | null
          outcome?: string | null
          started_at?: string | null
          status?: string
          success_metric?: string
          target_value?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          baseline_value?: number | null
          business_id?: string
          completed_at?: string | null
          confidence?: number
          created_at?: string
          created_by?: string
          evidence_source?: string
          evidence_summary?: string
          experiment_type?: string
          hypothesis?: string
          id?: string
          idempotency_key?: string | null
          intervention?: string
          observed_value?: number | null
          opportunity_id?: string | null
          outcome?: string | null
          started_at?: string | null
          status?: string
          success_metric?: string
          target_value?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_experiment_opportunity_business_fk"
            columns: ["opportunity_id", "business_id"]
            isOneToOne: false
            referencedRelation: "growth_opportunities"
            referencedColumns: ["id", "business_id"]
          },
          {
            foreignKeyName: "growth_experiments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_opportunities: {
        Row: {
          business_id: string
          category: string
          confidence: number
          created_at: string
          created_by: string
          evidence: NonNullable<Json>
          evidence_summary: string
          evidence_type: string
          hypothesis: string
          id: string
          idempotency_key: string | null
          priority: number
          recommended_action: string
          status: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category?: string
          confidence?: number
          created_at?: string
          created_by: string
          evidence?: NonNullable<Json>
          evidence_summary?: string
          evidence_type?: string
          hypothesis: string
          id?: string
          idempotency_key?: string | null
          priority?: number
          recommended_action?: string
          status?: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          category?: string
          confidence?: number
          created_at?: string
          created_by?: string
          evidence?: NonNullable<Json>
          evidence_summary?: string
          evidence_type?: string
          hypothesis?: string
          id?: string
          idempotency_key?: string | null
          priority?: number
          recommended_action?: string
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_opportunities_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      image_generation_jobs: {
        Row: {
          actual_credits: number
          agent_task_id: string | null
          aspect_ratio: string
          business_id: string
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          idempotency_key: string
          prompt: string
          provider_cost_usd: number | null
          provider_model: string
          provider_request_id: string | null
          public_url: string | null
          quality: string
          reservation_id: string | null
          source_creative_id: string | null
          status: string
          storage_path: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_credits?: number
          agent_task_id?: string | null
          aspect_ratio: string
          business_id: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key: string
          prompt: string
          provider_cost_usd?: number | null
          provider_model?: string
          provider_request_id?: string | null
          public_url?: string | null
          quality: string
          reservation_id?: string | null
          source_creative_id?: string | null
          status?: string
          storage_path?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_credits?: number
          agent_task_id?: string | null
          aspect_ratio?: string
          business_id?: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string
          prompt?: string
          provider_cost_usd?: number | null
          provider_model?: string
          provider_request_id?: string | null
          public_url?: string | null
          quality?: string
          reservation_id?: string | null
          source_creative_id?: string | null
          status?: string
          storage_path?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "image_generation_jobs_agent_task_id_fkey"
            columns: ["agent_task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "image_generation_jobs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "image_generation_jobs_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "image_generation_jobs_source_creative_id_fkey"
            columns: ["source_creative_id"]
            isOneToOne: false
            referencedRelation: "business_creatives"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_health: {
        Row: {
          last_checked_at: string | null
          last_error_code: string | null
          last_success_at: string | null
          metadata: NonNullable<Json>
          provider: string
          status: string
        }
        ComputedFields: never
        Insert: {
          last_checked_at?: string | null
          last_error_code?: string | null
          last_success_at?: string | null
          metadata?: NonNullable<Json>
          provider: string
          status?: string
        }
        Update: {
          last_checked_at?: string | null
          last_error_code?: string | null
          last_success_at?: string | null
          metadata?: NonNullable<Json>
          provider?: string
          status?: string
        }
        Relationships: []
      }
      intelligence_patterns: {
        Row: {
          business_type_key: string
          campaign_objective: string
          created_at: string
          expires_at: string
          id: string
          lower_quartile: number | null
          median_value: number
          metric_key: string
          minimum_days_per_business: number
          period_end: string
          period_start: string
          published: boolean
          refreshed_at: string
          sample_businesses: number
          sample_campaigns: number
          sample_days: number
          upper_quartile: number | null
        }
        ComputedFields: never
        Insert: {
          business_type_key: string
          campaign_objective: string
          created_at?: string
          expires_at?: string
          id?: string
          lower_quartile?: number | null
          median_value: number
          metric_key: string
          minimum_days_per_business?: number
          period_end: string
          period_start: string
          published?: boolean
          refreshed_at?: string
          sample_businesses: number
          sample_campaigns: number
          sample_days: number
          upper_quartile?: number | null
        }
        Update: {
          business_type_key?: string
          campaign_objective?: string
          created_at?: string
          expires_at?: string
          id?: string
          lower_quartile?: number | null
          median_value?: number
          metric_key?: string
          minimum_days_per_business?: number
          period_end?: string
          period_start?: string
          published?: boolean
          refreshed_at?: string
          sample_businesses?: number
          sample_campaigns?: number
          sample_days?: number
          upper_quartile?: number | null
        }
        Relationships: []
      }
      ledger_entries: {
        Row: {
          amount_minor: number
          business_id: string
          created_at: string
          currency: string
          deposit_id: string | null
          entry_type: Database["public"]["Enums"]["ledger_type"]
          fee_rate: number | null
          id: string
          idempotency_key: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          business_id: string
          created_at?: string
          currency: string
          deposit_id?: string | null
          entry_type: Database["public"]["Enums"]["ledger_type"]
          fee_rate?: number | null
          id?: string
          idempotency_key: string
          note?: string | null
        }
        Update: {
          amount_minor?: number
          business_id?: string
          created_at?: string
          currency?: string
          deposit_id?: string | null
          entry_type?: Database["public"]["Enums"]["ledger_type"]
          fee_rate?: number | null
          id?: string
          idempotency_key?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_deposit_id_fkey"
            columns: ["deposit_id"]
            isOneToOne: false
            referencedRelation: "deposits"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_spend_reconciliations: {
        Row: {
          business_id: string
          campaign_id: string
          id: string
          provider_spend_minor: number
          spend_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          campaign_id: string
          id?: string
          provider_spend_minor: number
          spend_date: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          campaign_id?: string
          id?: string
          provider_spend_minor?: number
          spend_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_spend_reconciliations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_spend_reconciliations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          campaign_updates: boolean
          in_app_enabled: boolean
          low_balance: boolean
          payment_updates: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_updates?: boolean
          in_app_enabled?: boolean
          low_balance?: boolean
          payment_updates?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_updates?: boolean
          in_app_enabled?: boolean
          low_balance?: boolean
          payment_updates?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          business_id: string | null
          category: string
          channel: string
          created_at: string
          id: string
          idempotency_key: string
          metadata: NonNullable<Json>
          provider_message_id: string | null
          read_at: string | null
          sent_at: string | null
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          business_id?: string | null
          category: string
          channel: string
          created_at?: string
          id?: string
          idempotency_key: string
          metadata?: NonNullable<Json>
          provider_message_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          status?: string
          title: string
          user_id: string
        }
        Update: {
          body?: string
          business_id?: string | null
          category?: string
          channel?: string
          created_at?: string
          id?: string
          idempotency_key?: string
          metadata?: NonNullable<Json>
          provider_message_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_intents: {
        Row: {
          amount_minor: number
          billing_period_snapshot: string | null
          business_id: string | null
          checkout_url: string | null
          created_at: string
          credit_amount: number | null
          currency: string
          currency_precision: number
          expires_at: string | null
          fee_minor: number | null
          fee_rate: number | null
          fx_quoted_at: string | null
          fx_rate: number | null
          fx_source: string | null
          id: string
          local_amount_minor: number | null
          local_currency: string | null
          net_minor: number | null
          package_id: string | null
          payment_instruction: string | null
          payment_method: string
          plan_snapshot: Json | null
          provider: string
          provider_charge_id: string | null
          provider_order_id: string | null
          provider_payload: NonNullable<Json>
          provider_status: string | null
          provider_version: string
          purpose: string
          reference: string
          request_id: string | null
          status: string
          subscription_plan_id: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          billing_period_snapshot?: string | null
          business_id?: string | null
          checkout_url?: string | null
          created_at?: string
          credit_amount?: number | null
          currency: string
          currency_precision?: number
          expires_at?: string | null
          fee_minor?: number | null
          fee_rate?: number | null
          fx_quoted_at?: string | null
          fx_rate?: number | null
          fx_source?: string | null
          id?: string
          local_amount_minor?: number | null
          local_currency?: string | null
          net_minor?: number | null
          package_id?: string | null
          payment_instruction?: string | null
          payment_method: string
          plan_snapshot?: Json | null
          provider?: string
          provider_charge_id?: string | null
          provider_order_id?: string | null
          provider_payload?: NonNullable<Json>
          provider_status?: string | null
          provider_version?: string
          purpose: string
          reference: string
          request_id?: string | null
          status?: string
          subscription_plan_id?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          amount_minor?: number
          billing_period_snapshot?: string | null
          business_id?: string | null
          checkout_url?: string | null
          created_at?: string
          credit_amount?: number | null
          currency?: string
          currency_precision?: number
          expires_at?: string | null
          fee_minor?: number | null
          fee_rate?: number | null
          fx_quoted_at?: string | null
          fx_rate?: number | null
          fx_source?: string | null
          id?: string
          local_amount_minor?: number | null
          local_currency?: string | null
          net_minor?: number | null
          package_id?: string | null
          payment_instruction?: string | null
          payment_method?: string
          plan_snapshot?: Json | null
          provider?: string
          provider_charge_id?: string | null
          provider_order_id?: string | null
          provider_payload?: NonNullable<Json>
          provider_status?: string | null
          provider_version?: string
          purpose?: string
          reference?: string
          request_id?: string | null
          status?: string
          subscription_plan_id?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_intents_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_intents_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_intents_plan_fk"
            columns: ["subscription_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_snapshots: {
        Row: {
          business_id: string
          captured_at: string
          creator_id: string
          id: string
          publication_id: string
          raw: NonNullable<Json>
          source: string
          views: number | null
          watch_ms: number | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          captured_at?: string
          creator_id: string
          id?: string
          publication_id: string
          raw?: NonNullable<Json>
          source: string
          views?: number | null
          watch_ms?: number | null
        }
        Update: {
          business_id?: string
          captured_at?: string
          creator_id?: string
          id?: string
          publication_id?: string
          raw?: NonNullable<Json>
          source?: string
          views?: number | null
          watch_ms?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "performance_snapshots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "performance_snapshots_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "campaign_publications"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_verification_challenges: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          phone_e164: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          phone_e164: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone_e164?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_config: {
        Row: {
          agent_enabled: boolean
          agent_max_concurrent_tasks_per_business: number
          agent_max_concurrent_tasks_per_user: number
          agent_max_conversation_messages: number
          agent_max_requests_per_business_per_hour: number
          agent_max_requests_per_user_per_hour: number
          agent_max_tool_calls_per_task: number
          ai_artifact_max_reservation_credits: number
          ai_credit_value_usd: number
          ai_max_reservation_credits: number
          ai_memory_backfill_per_task: number
          ai_memory_recent_facts_limit: number
          ai_memory_semantic_matches: number
          ai_refund_policy: string
          ai_retail_markup: number
          ai_task_max_tokens: number
          business_artifact_embedding_max_chars: number
          business_artifact_max_size_bytes: number
          business_artifact_max_text_chars: number
          business_memory_retention_days: number
          campaign_agent_monitor_interval_hours: number
          campaign_default_duration_days: number
          campaign_optimizer_default_cooldown_hours: number
          campaign_optimizer_default_lookback_days: number
          campaign_optimizer_default_max_frequency: number
          campaign_optimizer_default_min_clicks: number
          campaign_optimizer_default_min_results: number
          creator_campaigns_enabled: boolean
          creator_default_max_creators: number
          creator_min_payout_minor: number
          creator_payout_fee_rate: number
          creator_view_rate_minor: number | null
          creator_watch_hour_rate_minor: number | null
          currency: string
          currency_precision: number
          daily_free_ai_credits: number
          id: boolean
          image_default_model: string | null
          image_generation_max_reservation_credits: number
          intelligence_enabled: boolean
          intelligence_lookback_days: number
          intelligence_min_businesses: number
          intelligence_min_campaign_days: number
          intelligence_pattern_ttl_days: number
          learning_min_completed_experiments: number
          learning_min_confidence: number
          learning_pattern_ttl_days: number
          marketing_fee_rate: number
          meta_currency_minor_unit_factor: number
          meta_execution_enabled: boolean
          meta_sync_interval_minutes: number
          min_active_balance_minor: number
          min_deposit_minor: number
          notifications_enabled: boolean
          payments_enabled: boolean
          server_timezone: string
          subscription_credit_rollover_enabled: boolean
          subscription_policy: NonNullable<Json>
          updated_at: string
          video_default_aspect_ratio: string
          video_default_duration_seconds: number
          video_default_model: string | null
          video_default_resolution: string
          video_generate_audio: boolean
          video_generation_max_reservation_credits: number
          zernio_system_facebook_connection_id: string | null
          zernio_system_facebook_page_id: string | null
          zernio_system_meta_ad_account_id: string | null
          zernio_system_metaads_connection_id: string | null
          zernio_system_profile_id: string | null
          zernio_system_sms_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_enabled?: boolean
          agent_max_concurrent_tasks_per_business?: number
          agent_max_concurrent_tasks_per_user?: number
          agent_max_conversation_messages?: number
          agent_max_requests_per_business_per_hour?: number
          agent_max_requests_per_user_per_hour?: number
          agent_max_tool_calls_per_task?: number
          ai_artifact_max_reservation_credits?: number
          ai_credit_value_usd?: number
          ai_max_reservation_credits?: number
          ai_memory_backfill_per_task?: number
          ai_memory_recent_facts_limit?: number
          ai_memory_semantic_matches?: number
          ai_refund_policy?: string
          ai_retail_markup?: number
          ai_task_max_tokens?: number
          business_artifact_embedding_max_chars?: number
          business_artifact_max_size_bytes?: number
          business_artifact_max_text_chars?: number
          business_memory_retention_days?: number
          campaign_agent_monitor_interval_hours?: number
          campaign_default_duration_days?: number
          campaign_optimizer_default_cooldown_hours?: number
          campaign_optimizer_default_lookback_days?: number
          campaign_optimizer_default_max_frequency?: number
          campaign_optimizer_default_min_clicks?: number
          campaign_optimizer_default_min_results?: number
          creator_campaigns_enabled?: boolean
          creator_default_max_creators?: number
          creator_min_payout_minor?: number
          creator_payout_fee_rate?: number
          creator_view_rate_minor?: number | null
          creator_watch_hour_rate_minor?: number | null
          currency?: string
          currency_precision?: number
          daily_free_ai_credits?: number
          id?: boolean
          image_default_model?: string | null
          image_generation_max_reservation_credits?: number
          intelligence_enabled?: boolean
          intelligence_lookback_days?: number
          intelligence_min_businesses?: number
          intelligence_min_campaign_days?: number
          intelligence_pattern_ttl_days?: number
          learning_min_completed_experiments?: number
          learning_min_confidence?: number
          learning_pattern_ttl_days?: number
          marketing_fee_rate?: number
          meta_currency_minor_unit_factor?: number
          meta_execution_enabled?: boolean
          meta_sync_interval_minutes?: number
          min_active_balance_minor?: number
          min_deposit_minor?: number
          notifications_enabled?: boolean
          payments_enabled?: boolean
          server_timezone?: string
          subscription_credit_rollover_enabled?: boolean
          subscription_policy?: NonNullable<Json>
          updated_at?: string
          video_default_aspect_ratio?: string
          video_default_duration_seconds?: number
          video_default_model?: string | null
          video_default_resolution?: string
          video_generate_audio?: boolean
          video_generation_max_reservation_credits?: number
          zernio_system_facebook_connection_id?: string | null
          zernio_system_facebook_page_id?: string | null
          zernio_system_meta_ad_account_id?: string | null
          zernio_system_metaads_connection_id?: string | null
          zernio_system_profile_id?: string | null
          zernio_system_sms_account_id?: string | null
        }
        Update: {
          agent_enabled?: boolean
          agent_max_concurrent_tasks_per_business?: number
          agent_max_concurrent_tasks_per_user?: number
          agent_max_conversation_messages?: number
          agent_max_requests_per_business_per_hour?: number
          agent_max_requests_per_user_per_hour?: number
          agent_max_tool_calls_per_task?: number
          ai_artifact_max_reservation_credits?: number
          ai_credit_value_usd?: number
          ai_max_reservation_credits?: number
          ai_memory_backfill_per_task?: number
          ai_memory_recent_facts_limit?: number
          ai_memory_semantic_matches?: number
          ai_refund_policy?: string
          ai_retail_markup?: number
          ai_task_max_tokens?: number
          business_artifact_embedding_max_chars?: number
          business_artifact_max_size_bytes?: number
          business_artifact_max_text_chars?: number
          business_memory_retention_days?: number
          campaign_agent_monitor_interval_hours?: number
          campaign_default_duration_days?: number
          campaign_optimizer_default_cooldown_hours?: number
          campaign_optimizer_default_lookback_days?: number
          campaign_optimizer_default_max_frequency?: number
          campaign_optimizer_default_min_clicks?: number
          campaign_optimizer_default_min_results?: number
          creator_campaigns_enabled?: boolean
          creator_default_max_creators?: number
          creator_min_payout_minor?: number
          creator_payout_fee_rate?: number
          creator_view_rate_minor?: number | null
          creator_watch_hour_rate_minor?: number | null
          currency?: string
          currency_precision?: number
          daily_free_ai_credits?: number
          id?: boolean
          image_default_model?: string | null
          image_generation_max_reservation_credits?: number
          intelligence_enabled?: boolean
          intelligence_lookback_days?: number
          intelligence_min_businesses?: number
          intelligence_min_campaign_days?: number
          intelligence_pattern_ttl_days?: number
          learning_min_completed_experiments?: number
          learning_min_confidence?: number
          learning_pattern_ttl_days?: number
          marketing_fee_rate?: number
          meta_currency_minor_unit_factor?: number
          meta_execution_enabled?: boolean
          meta_sync_interval_minutes?: number
          min_active_balance_minor?: number
          min_deposit_minor?: number
          notifications_enabled?: boolean
          payments_enabled?: boolean
          server_timezone?: string
          subscription_credit_rollover_enabled?: boolean
          subscription_policy?: NonNullable<Json>
          updated_at?: string
          video_default_aspect_ratio?: string
          video_default_duration_seconds?: number
          video_default_model?: string | null
          video_default_resolution?: string
          video_generate_audio?: boolean
          video_generation_max_reservation_credits?: number
          zernio_system_facebook_connection_id?: string | null
          zernio_system_facebook_page_id?: string | null
          zernio_system_meta_ad_account_id?: string | null
          zernio_system_metaads_connection_id?: string | null
          zernio_system_profile_id?: string | null
          zernio_system_sms_account_id?: string | null
        }
        Relationships: []
      }
      platform_provider_profiles: {
        Row: {
          active_model: string | null
          capability: string
          catalog_checked_at: string | null
          dimensions: number
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_model?: string | null
          capability: string
          catalog_checked_at?: string | null
          dimensions: number
          provider: string
          updated_at?: string
        }
        Update: {
          active_model?: string | null
          capability?: string
          catalog_checked_at?: string | null
          dimensions?: number
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          active: boolean
          billing_period: string
          code: string
          created_at: string
          currency: string
          currency_precision: number
          description: string | null
          entitlements: NonNullable<Json>
          flutterwave_plan_id: string | null
          id: string
          image_commitment_max: number | null
          image_commitment_min: number | null
          included_credits: number
          name: string
          price_minor: number
          pricing_version: number
          sort_order: number
          updated_at: string
          video_commitment_max: number | null
          video_commitment_min: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          billing_period?: string
          code: string
          created_at?: string
          currency?: string
          currency_precision?: number
          description?: string | null
          entitlements?: NonNullable<Json>
          flutterwave_plan_id?: string | null
          id?: string
          image_commitment_max?: number | null
          image_commitment_min?: number | null
          included_credits?: number
          name: string
          price_minor: number
          pricing_version?: number
          sort_order?: number
          updated_at?: string
          video_commitment_max?: number | null
          video_commitment_min?: number | null
        }
        Update: {
          active?: boolean
          billing_period?: string
          code?: string
          created_at?: string
          currency?: string
          currency_precision?: number
          description?: string | null
          entitlements?: NonNullable<Json>
          flutterwave_plan_id?: string | null
          id?: string
          image_commitment_max?: number | null
          image_commitment_min?: number | null
          included_credits?: number
          name?: string
          price_minor?: number
          pricing_version?: number
          sort_order?: number
          updated_at?: string
          video_commitment_max?: number | null
          video_commitment_min?: number | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount_minor: number | null
          cancel_at_period_end: boolean
          created_at: string
          currency: string | null
          currency_precision: number
          current_period_end: string | null
          current_period_start: string | null
          customer_email: string | null
          id: string
          plan_id: string
          plan_snapshot: Json | null
          provider: string
          provider_customer_id: string | null
          provider_plan_id: string | null
          provider_subscription_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_minor?: number | null
          cancel_at_period_end?: boolean
          created_at?: string
          currency?: string | null
          currency_precision?: number
          current_period_end?: string | null
          current_period_start?: string | null
          customer_email?: string | null
          id?: string
          plan_id: string
          plan_snapshot?: Json | null
          provider?: string
          provider_customer_id?: string | null
          provider_plan_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_minor?: number | null
          cancel_at_period_end?: boolean
          created_at?: string
          currency?: string | null
          currency_precision?: number
          current_period_end?: string | null
          current_period_start?: string | null
          customer_email?: string | null
          id?: string
          plan_id?: string
          plan_snapshot?: Json | null
          provider?: string
          provider_customer_id?: string | null
          provider_plan_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_rate_limit_events: {
        Row: {
          bucket_key: string
          completed_at: string | null
          created_at: string
          id: string
          request_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          completed_at?: string | null
          created_at?: string
          id?: string
          request_id: string
          user_id: string
        }
        Update: {
          bucket_key?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          request_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_generation_jobs: {
        Row: {
          actual_credits: number
          agent_task_id: string | null
          aspect_ratio: string
          business_id: string
          claim_token: string | null
          claimed_at: string | null
          completed_at: string | null
          created_at: string
          duration_seconds: number
          error_message: string | null
          generate_audio: boolean
          id: string
          idempotency_key: string
          lease_expires_at: string | null
          polling_url: string | null
          prompt: string
          provider_cost_usd: number | null
          provider_job_id: string | null
          provider_model: string
          public_url: string | null
          reservation_id: string | null
          resolution: string
          status: string
          storage_path: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_credits?: number
          agent_task_id?: string | null
          aspect_ratio: string
          business_id: string
          claim_token?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          created_at?: string
          duration_seconds: number
          error_message?: string | null
          generate_audio?: boolean
          id?: string
          idempotency_key: string
          lease_expires_at?: string | null
          polling_url?: string | null
          prompt: string
          provider_cost_usd?: number | null
          provider_job_id?: string | null
          provider_model: string
          public_url?: string | null
          reservation_id?: string | null
          resolution: string
          status?: string
          storage_path?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_credits?: number
          agent_task_id?: string | null
          aspect_ratio?: string
          business_id?: string
          claim_token?: string | null
          claimed_at?: string | null
          completed_at?: string | null
          created_at?: string
          duration_seconds?: number
          error_message?: string | null
          generate_audio?: boolean
          id?: string
          idempotency_key?: string
          lease_expires_at?: string | null
          polling_url?: string | null
          prompt?: string
          provider_cost_usd?: number | null
          provider_job_id?: string | null
          provider_model?: string
          public_url?: string | null
          reservation_id?: string | null
          resolution?: string
          status?: string
          storage_path?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_generation_jobs_agent_task_id_fkey"
            columns: ["agent_task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_generation_jobs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_generation_jobs_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawal_requests: {
        Row: {
          admin_note: string | null
          approved_minor: number | null
          business_id: string
          currency: string
          customer_message: string | null
          id: string
          payout_reference: string | null
          processed_at: string | null
          request_id: string | null
          requested_at: string
          requested_minor: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          approved_minor?: number | null
          business_id: string
          currency: string
          customer_message?: string | null
          id?: string
          payout_reference?: string | null
          processed_at?: string | null
          request_id?: string | null
          requested_at?: string
          requested_minor: number
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          approved_minor?: number | null
          business_id?: string
          currency?: string
          customer_message?: string | null
          id?: string
          payout_reference?: string | null
          processed_at?: string | null
          request_id?: string | null
          requested_at?: string
          requested_minor?: number
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_items: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          kind: string
          linked_business_id: string | null
          owner_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind: string
          linked_business_id?: string | null
          owner_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          linked_business_id?: string | null
          owner_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_items_linked_business_id_fkey"
            columns: ["linked_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_knowledge: {
        Row: {
          category: string
          confidence: number
          conversation_id: string | null
          created_at: string
          fact_status: string
          id: string
          knowledge_key: string
          owner_id: string
          source_id: string | null
          source_message_id: string | null
          source_type: string
          supersedes_id: string | null
          updated_at: string
          valid_until: string | null
          value: NonNullable<Json>
          version: number
          workspace_item_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          confidence?: number
          conversation_id?: string | null
          created_at?: string
          fact_status?: string
          id?: string
          knowledge_key: string
          owner_id: string
          source_id?: string | null
          source_message_id?: string | null
          source_type?: string
          supersedes_id?: string | null
          updated_at?: string
          valid_until?: string | null
          value: NonNullable<Json>
          version?: number
          workspace_item_id?: string | null
        }
        Update: {
          category?: string
          confidence?: number
          conversation_id?: string | null
          created_at?: string
          fact_status?: string
          id?: string
          knowledge_key?: string
          owner_id?: string
          source_id?: string | null
          source_message_id?: string | null
          source_type?: string
          supersedes_id?: string | null
          updated_at?: string
          valid_until?: string | null
          value?: NonNullable<Json>
          version?: number
          workspace_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspace_knowledge_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "business_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_knowledge_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "business_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_knowledge_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "workspace_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_knowledge_workspace_item_id_fkey"
            columns: ["workspace_item_id"]
            isOneToOne: false
            referencedRelation: "workspace_items"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_accounts: {
        Row: {
          business_id: string
          created_at: string
          display_name: string | null
          id: string
          metadata: NonNullable<Json>
          platform: string
          provider_account_id: string
          provider_profile_id: string
          status: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          display_name?: string | null
          id?: string
          metadata?: NonNullable<Json>
          platform: string
          provider_account_id: string
          provider_profile_id: string
          status?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          display_name?: string | null
          id?: string
          metadata?: NonNullable<Json>
          platform?: string
          provider_account_id?: string
          provider_profile_id?: string
          status?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zernio_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_connections: {
        Row: {
          account_ids: string[]
          auth_url: string | null
          business_id: string
          created_at: string
          id: string
          platform: string
          provider_connection_id: string
          status: string
          updated_at: string
          zernio_profile_id: string
        }
        ComputedFields: never
        Insert: {
          account_ids?: string[]
          auth_url?: string | null
          business_id: string
          created_at?: string
          id?: string
          platform: string
          provider_connection_id: string
          status?: string
          updated_at?: string
          zernio_profile_id: string
        }
        Update: {
          account_ids?: string[]
          auth_url?: string | null
          business_id?: string
          created_at?: string
          id?: string
          platform?: string
          provider_connection_id?: string
          status?: string
          updated_at?: string
          zernio_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_connections_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zernio_connections_zernio_profile_id_fkey"
            columns: ["zernio_profile_id"]
            isOneToOne: false
            referencedRelation: "zernio_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_conversations: {
        Row: {
          business_id: string
          created_at: string
          id: string
          last_message: string | null
          last_message_at: string | null
          metadata: NonNullable<Json>
          participant_name: string | null
          platform: string
          provider_account_id: string | null
          provider_conversation_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          metadata?: NonNullable<Json>
          participant_name?: string | null
          platform: string
          provider_account_id?: string | null
          provider_conversation_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          metadata?: NonNullable<Json>
          participant_name?: string | null
          platform?: string
          provider_account_id?: string | null
          provider_conversation_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_conversations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_posts: {
        Row: {
          business_id: string
          content: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          platforms: NonNullable<Json>
          provider_post_id: string
          published_at: string | null
          scheduled_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          content: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          platforms?: NonNullable<Json>
          provider_post_id: string
          published_at?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          content?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          platforms?: NonNullable<Json>
          provider_post_id?: string
          published_at?: string | null
          scheduled_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_posts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_profiles: {
        Row: {
          business_id: string
          created_at: string
          external_id: string
          id: string
          profile_name: string
          provider_profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          external_id: string
          id?: string
          profile_name: string
          provider_profile_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          external_id?: string
          id?: string
          profile_name?: string
          provider_profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_profiles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_tracking_sites: {
        Row: {
          business_id: string
          created_at: string
          destination_ids: NonNullable<Json>
          id: string
          metadata: NonNullable<Json>
          provider_site_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          destination_ids?: NonNullable<Json>
          id?: string
          metadata?: NonNullable<Json>
          provider_site_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          destination_ids?: NonNullable<Json>
          id?: string
          metadata?: NonNullable<Json>
          provider_site_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_tracking_sites_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      zernio_webhook_credentials: {
        Row: {
          encrypted_secret: string
          updated_at: string
          webhook_id: string
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          encrypted_secret: string
          updated_at?: string
          webhook_id: string
          webhook_url?: string | null
        }
        Update: {
          encrypted_secret?: string
          updated_at?: string
          webhook_id?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      zernio_webhook_events: {
        Row: {
          business_id: string | null
          error_message: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_status: string
          provider_event_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          provider_event_id: string
          received_at?: string
        }
        Update: {
          business_id?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          provider_event_id?: string
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "zernio_webhook_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      kaliza_accept_creator_assignment: {
        Args: { p_campaign_id: string; p_creator_id: string }
        Returns: string
      }
      kaliza_admin_withdrawal_action: {
        Args: {
          p_action: string
          p_admin_note?: string
          p_payout_reference?: string
          p_withdrawal_id: string
        }
        Returns: boolean
      }
      kaliza_apply_subscription_renewal: {
        Args: { p_provider_transaction_id: string; p_subscription_id: string }
        Returns: boolean
      }
      kaliza_approve_creator_campaign: {
        Args: { p_campaign_id: string; p_user_id: string }
        Returns: Json
      }
      kaliza_claim_video_generation_jobs: {
        Args: { p_lease_seconds?: number; p_limit?: number }
        Returns: {
          actual_credits: number
          agent_task_id: string | null
          aspect_ratio: string
          business_id: string
          claim_token: string | null
          claimed_at: string | null
          completed_at: string | null
          created_at: string
          duration_seconds: number
          error_message: string | null
          generate_audio: boolean
          id: string
          idempotency_key: string
          lease_expires_at: string | null
          polling_url: string | null
          prompt: string
          provider_cost_usd: number | null
          provider_job_id: string | null
          provider_model: string
          public_url: string | null
          reservation_id: string | null
          resolution: string
          status: string
          storage_path: string | null
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "video_generation_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      kaliza_close_creator_campaign: {
        Args: { p_campaign_id: string; p_status: string }
        Returns: number
      }
      kaliza_complete_payment: {
        Args: {
          p_payment_intent_id: string
          p_provider_payload?: Json
          p_provider_reference: string
        }
        Returns: Json
      }
      kaliza_consume_business_rate_limit: {
        Args: {
          p_bucket_key: string
          p_business_id: string
          p_concurrent_limit: number
          p_hourly_limit: number
          p_request_id: string
        }
        Returns: Json
      }
      kaliza_consume_user_rate_limit: {
        Args: {
          p_bucket_key: string
          p_concurrent_limit: number
          p_hourly_limit: number
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      kaliza_extend_ai_reservation: {
        Args: { p_requested_credits: number; p_reservation_id: string }
        Returns: number
      }
      kaliza_get_wallet_summary: {
        Args: { p_business_id: string }
        Returns: {
          fees_minor: number
          frozen_minor: number
          gross_minor: number
          net_minor: number
          remaining_minor: number
          reserved_minor: number
          spend_minor: number
        }[]
      }
      kaliza_has_shared_intelligence_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      kaliza_queue_agent_task_resume: {
        Args: { p_task_id: string; p_user_id: string }
        Returns: boolean
      }
      kaliza_reconcile_meta_spend: {
        Args: {
          p_campaign_id: string
          p_spend_date: string
          p_spend_minor: number
        }
        Returns: number
      }
      kaliza_record_performance: {
        Args: {
          p_publication_id: string
          p_raw: Json
          p_source: string
          p_views: number
          p_watch_ms: number
        }
        Returns: Json
      }
      kaliza_recover_ai_credit_debt: {
        Args: { p_payment_intent_id: string; p_user_id: string }
        Returns: number
      }
      kaliza_release_ai_credits: {
        Args: { p_reason?: string; p_reservation_id: string }
        Returns: boolean
      }
      kaliza_release_campaign_reservation: {
        Args: { p_campaign_id: string; p_reason?: string }
        Returns: number
      }
      kaliza_request_creator_payout: {
        Args: { p_creator_id: string; p_request_id: string }
        Returns: string
      }
      kaliza_request_withdrawal: {
        Args: {
          p_amount_minor: number
          p_business_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: string
      }
      kaliza_reserve_ai_credits: {
        Args: {
          p_amount: number
          p_business_id: string
          p_task_id: string
          p_user_id: string
        }
        Returns: string
      }
      kaliza_reserve_campaign_budget: {
        Args: {
          p_budget_minor: number
          p_business_id: string
          p_name: string
          p_objective: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      kaliza_reserve_campaign_resume: {
        Args: {
          p_budget_minor: number
          p_business_id: string
          p_campaign_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      kaliza_review_business_knowledge: {
        Args: {
          p_actor_user_id: string
          p_business_id: string
          p_knowledge_id: string
          p_new_status: string
          p_note?: string
        }
        Returns: boolean
      }
      kaliza_search_business_knowledge: {
        Args: {
          p_business_id: string
          p_embedding: string
          p_embedding_model: string
          p_limit?: number
        }
        Returns: {
          category: string
          confidence: number
          fact_status: string
          id: string
          knowledge_key: string
          similarity: number
          source_id: string
          source_type: string
          value: Json
          version: number
        }[]
      }
      kaliza_set_subscription_status: {
        Args: { p_status: string; p_subscription_id: string }
        Returns: boolean
      }
      kaliza_settle_ai_credits: {
        Args: {
          p_actual_credits: number
          p_input_tokens: number
          p_output_tokens: number
          p_provider_cost_usd: number
          p_provider_model: string
          p_provider_request_id: string
          p_reservation_id: string
          p_retail_value_usd: number
          p_task_type?: string
        }
        Returns: boolean
      }
      kaliza_settle_ai_credits_with_metadata: {
        Args: {
          p_actual_credits: number
          p_input_tokens: number
          p_metadata?: Json
          p_output_tokens: number
          p_provider_cost_usd: number
          p_provider_model: string
          p_provider_request_id: string
          p_reservation_id: string
          p_retail_value_usd: number
          p_task_type?: string
        }
        Returns: boolean
      }
      refresh_business_learning_patterns: {
        Args: { p_business_id: string }
        Returns: number
      }
      refresh_intelligence_patterns: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      app_role: "user" | "admin" | "creator"
      ledger_type:
        | "deposit_gross"
        | "marketing_fee"
        | "net_allocation"
        | "reservation"
        | "reservation_release"
        | "ad_spend"
        | "withdrawal_freeze"
        | "withdrawal_paid"
        | "adjustment"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["user", "admin", "creator"],
      ledger_type: [
        "deposit_gross",
        "marketing_fee",
        "net_allocation",
        "reservation",
        "reservation_release",
        "ad_spend",
        "withdrawal_freeze",
        "withdrawal_paid",
        "adjustment",
      ],
    },
  },
} as const
