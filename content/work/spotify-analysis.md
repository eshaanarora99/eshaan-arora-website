---
{"title":"Spotify Listening History","slug":"spotify-analysis","category":"Data · Independent exploration","description":"A Python script that processes a personal Spotify streaming-history export into listening charts and location maps.","tools":["Python","pandas","Matplotlib","Folium"],"status":"Python project"}
---
## Overview

Spotify's extended streaming-history export logs every track played along with timestamps, duration, platform, and IP data. I wrote a Python script to combine those JSON files and summarize how my listening habits changed over time.

## What it does

The script merges the raw JSON files into a single dataset, totals overall listening time, ranks top artists and tracks, breaks down platform usage, and plots monthly listening activity. It also includes an optional step that maps approximate streaming locations using IP geolocation.

## Tools and setup

Data cleaning and aggregation use pandas, charts use Matplotlib, and the optional location maps use GeoIP2 and Folium. To run it yourself, download your extended streaming history from Spotify, adjust the file paths in the script for your machine, and add a local GeoLite2 database if you want the map outputs.

## Notes on privacy and caveats

Because Spotify exports contain personal timestamps and IP addresses, the script is meant to run strictly locally on your own machine rather than uploading data anywhere. IP geolocation is also approximate (often reflecting an ISP hub rather than exact location), and raw play counts don't always separate active listening from background playback.

## Links

- [View or download the Python script](/lab/spotify-source/)
- [Repository on GitHub](https://github.com/eshaanarora99/Spotify_Data_Analysis)
