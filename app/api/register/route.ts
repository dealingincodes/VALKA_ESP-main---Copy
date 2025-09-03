import { NextRequest, NextResponse } from 'next/server'

// Handle CORS for production
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      teamName,
      teamLeaderName,
      teamLeaderRollNumber,
      batch,
      members,
    } = body

    // Validate required fields
    if (!teamName || !teamLeaderName || !teamLeaderRollNumber || !batch) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { 
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }
        }
      )
    }

    if (!members || members.length < 4) {
      return NextResponse.json(
        { message: 'At least 4 team members are required' },
        { 
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }
        }
      )
    }

    // Validate required members (first 4)
    for (let i = 0; i < 4; i++) {
      const member = members[i]
      if (!member.idNumber || !member.idName || !member.rollNumber) {
        return NextResponse.json(
          { message: `Member ${i + 1} is missing required information` },
          { 
            status: 400,
            headers: {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type',
            }
          }
        )
      }
    }

    // Prepare data for Google Sheets
    const registrationData = {
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      teamName,
      teamLeaderName,
      teamLeaderRollNumber,
      batch,
      members: members.map((member: any, index: number) => ({
        memberNumber: index + 1,
        idNumber: member.idNumber || '',
        idName: member.idName || '',
        rollNumber: member.rollNumber || '',
      }))
    }

    // Send data to Google Apps Script
    const googleScriptUrl = 'https://script.google.com/macros/s/AKfycbwWB2f5T3mO2XEn5Ng_8RJuNX8pu7kFfs6dbqKPYf3-XCjz4Vqabeww9uIMx0Lw6kEw/exec'
    
    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(registrationData),
    })

    if (!response.ok) {
      throw new Error(`Google Apps Script responded with status: ${response.status}`)
    }

    const result = await response.text()
    console.log('Google Sheets response:', result)

    return NextResponse.json(
      { message: 'Registration submitted successfully to Google Sheets' },
      { 
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { message: 'Failed to submit registration. Please try again.' },
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      }
    )
  }
}