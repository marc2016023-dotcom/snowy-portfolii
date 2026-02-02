# Portfolio: n8n AI Agent + Google Sheets Webhook Automation

## Project: Automated Lead Capture & Enrichment System

### Overview
A production-ready workflow that captures website form submissions, processes them with an AI agent, and stores structured data in Google Sheets with real-time error handling and logging.

### Tech Stack
- **Backend:** Laravel / PHP
- **Hosting:** Cloudways
- **Automation:** n8n (self-hosted or cloud)
- **Storage:** Google Sheets
- **AI Processing:** LLM-based enrichment and tagging

### Workflow Architecture

```
Website Form (Laravel)
    ↓
Webhook Trigger
    ↓
n8n Workflow
    ├─ Data Validation
    ├─ AI Agent Processing
    │   ├─ Extract structured data
    │   ├─ Tag leads (priority, category)
    │   └─ Enrichment (company lookup, industry classification)
    ├─ Data Normalization
    ├─ Google Sheets Append
    └─ Error Handling / Logging
```

### Key Features

1. **Webhook Integration**
   - Capture form submissions via n8n webhook endpoint
   - Validate incoming data structure
   - Handle retry logic for failed submissions

2. **AI Agent Processing**
   - Extract key information (name, email, company, inquiry type)
   - Tag leads by priority (hot/warm/cold)
   - Categorize inquiries (demo request, pricing, support, general)
   - Enrich with additional data (company size, industry)

3. **Data Storage**
   - Append to Google Sheets with structured format
   - Deduplication logic (email-based)
   - Timestamp tracking
   - Processing status column

4. **Error Handling**
   - Retry failed webhooks (exponential backoff)
   - Error logging for debugging
   - Fallback storage (local file if Sheets fails)
   - Alert mechanism for critical failures

### Sample n8n Workflow Structure

```json
{
  "nodes": [
    {
      "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "httpMethod": "POST",
        "path": "lead-capture"
      }
    },
    {
      "name": "Data Validation",
      "type": "n8n-nodes-base.function",
      "parameters": {
        "functionCode": "// Validate required fields..."
      }
    },
    {
      "name": "AI Agent",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "{{ $env.AI_ENDPOINT }}",
        "body": "{ \"data\": {{ $json }} }"
      }
    },
    {
      "name": "Google Sheets Append",
      "type": "n8n-nodes-base.googleSheets",
      "parameters": {
        "operation": "append",
        "sheetId": "{{ $env.GOOGLE_SHEET_ID }}",
        "range": "A:Z"
      }
    }
  ]
}
```

### Implementation Timeline

| Phase | Tasks | Duration |
|--------|--------|----------|
| Setup | n8n installation, webhook creation | 2 hours |
| Integration | Connect website form to webhook | 1 hour |
| AI Logic | Build AI processing workflow | 3-4 hours |
| Sheets | Setup Google Sheets connection | 1 hour |
| Testing | End-to-end testing, error handling | 2-3 hours |
| Documentation | Setup guide, handover | 1 hour |
| **Total** | | **8-10 hours** |

### Pricing Estimate

| Service | Estimated Cost |
|---------|----------------|
| n8n workflow setup & configuration | $150-200 |
| AI agent integration (prompt engineering) | $100-150 |
| Google Sheets connection & data mapping | $50-75 |
| Error handling & retry logic | $75-100 |
| Testing & documentation | $50-75 |
| **Total** | **$425-600** |
| **Hourly rate** | **$40-60/hr** |

### Deliverables

1. ✅ Working n8n workflow file (.json)
2. ✅ Laravel webhook integration code
3. ✅ Google Sheets template with proper columns
4. ✅ Setup documentation
5. ✅ Testing report with edge cases covered
6. ✅ 1 week post-launch support

### Why This Works

- **Low complexity:** Straightforward pipeline with clear steps
- **Scalable:** Can handle hundreds of submissions per day
- **Reliable:** Error handling and retry logic ensures no lost leads
- **Visible:** Real-time Google Sheets visibility for client
- **AI-powered:** Smart tagging and enrichment adds value
- **Cost-effective:** Uses open-source tools (n8n)

### Next Steps for Client

1. Provide access to n8n instance (or I can set up cloud version)
2. Share Google Sheet for lead storage
3. Provide website form structure (field names)
4. Define AI enrichment rules (what tags/priorities needed)
5. Set up webhook endpoint URL
6. Test & deploy

---

*This is a complete solution based on standard n8n/Laravel best practices. Actual implementation may vary based on specific client requirements.*
