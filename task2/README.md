# Task 2

## Notes

The following instruction in the task description was ambiguous:

> "Because the team has other things to work on too, this task is timeboxed to 1 hour and you should share the architecture diagram as a PDF file."

The architecture diagram is provided as a PDF file.

## Design Decisions

Membership data processing and file creation take a few seconds to complete. Since the client is comfortable receiving results asynchronously, the API triggers the processing and delivers the output via email rather than blocking the response.

If data extraction becomes a bottleneck, a pre-save strategy can be introduced for faster reads. Since the data is monthly, pre-saving can be triggered on a monthly schedule and served directly on subsequent requests.
