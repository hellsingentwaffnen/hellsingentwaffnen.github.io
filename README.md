# hellsingentwaffnen Arms Map

Mapping Arms Corporations in and around Munich

## How to use this repo

**Open** the site here: [https://hellsingentwaffnen.github.io](https://hellsingentwaffnen.github.io)

To **contribute**, update the app or expand the collection of locations in `./location`:

* add a new location as a new file
* expand a description or a cross-link

Please 
1. Create a pull request OR
2. contact the maintainer for writing access to push to main OR
3. send your updates to the maintainer

To **embed** this site, include this snippet in your site:

```
<iframe
    src="https://hellsingentwaffnen.github.io"
    width="100%"
    height="650"
    style="border:0;"
    loading="lazy"
    title="Munich Arms Map"
    allowfullscreen>
</iframe>
```

Please **clone** this repo in case it gets taken down. "Security" institutions might deem it dangerous to compile publically available data.

Feel free to **fork** this repo to create eg. a visual database of datacenters

Location data should follow the following template:

```
---
title: *short title, identical to file name*
name: *full name of the company in double quotes*
lat: *latitude, arbitrary precision*
lon: *longitude, arbitrary precision*
address: *full address in double quotes*
links: 
  other_corp1: *describe the connection*
  other_corp2: *describe the connection*
---

## Products

<Content>

## History

<Content>

## Connections

<Content>
```