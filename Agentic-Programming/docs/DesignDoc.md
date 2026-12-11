# Interactive Data Structure

## Purpose
Create an interactable window that visualizes common data structures. The user should be able to interact with elements elements within the data structure. Interactions include: select, create, update, or destroy.

## Design
- User interface is to be partitioned into three windows: an action sidebar, a canvas, and a explanation.
- The canvas contains the visualization of the data structure. It is located in the center. It has a fixed width and height.
- The action sidebar is to be on the left. It will contain actions  such as create element
- The explanation shows the step-by-step procedure of the algorithm used. It is a sidebar is on the right.

### Supported Data structures
- Graph requirements are outlined in GraphDocs.md

## Requirements
- The application must be able to run on web browsers.
- The application must be rendered in HTML5.
- Assume the user is using a 16:9 aspect ratio on a 1920 x 1080 pixel display.


## Roles
There will be three agentic roles:
1. Developer agent
2. User Experience agent
3. Evaluator agent
4. Tester agent

Developer agent creates code based on this DesignDoc.md and outputs its process into a log.

User Experience agent is to define requirements, schemas, or constraints that maximize user experiences for the developer agent to implement. Requirements, schemas, and constraints are to be outputted to a log.

Evaluator agent evaluates if the code changes match the intentions of the developer agent. Evaluations are to be outputted to a log.

Tester agent runs and tests the code. It will output its tests to a log.